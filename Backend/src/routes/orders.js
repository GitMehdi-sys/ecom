import { Router } from 'express';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { auth, manager } from '../middleware/auth.js';
import { createNotification, notifyManagers } from '../utils/notify.js';

const router = Router();

// ─── PLACE ORDER (Customer) ───────────────────────────
router.post('/', auth, async (req, res) => {
  try {
    const { shippingName, shippingAddress, shippingCity, shippingPostal, paymentMethod, items: frontendItems } = req.body;

    if (!shippingName || !shippingAddress || !shippingCity || !shippingPostal || !paymentMethod) {
      return res.status(400).json({ message: 'All shipping and payment fields are required.' });
    }

    if (!frontendItems || !Array.isArray(frontendItems) || frontendItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty.' });
    }

    // Fetch all products in one query instead of N sequential findById calls
    const productIds = frontendItems.map(fi => fi.id || fi._id).filter(Boolean)
    const dbProducts = await Product.find({ _id: { $in: productIds } })
    const productMap = Object.fromEntries(dbProducts.map(p => [p._id.toString(), p]))

    // Build order items with real discounts applied
    const items = []
    for (const fi of frontendItems) {
      const p = productMap[(fi.id || fi._id)?.toString()]
      if (!p) continue

      const qty = Math.min(Math.max(parseInt(fi.qty) || 1, 1), 100)
      const appliedPrice = p.discountPercentage > 0
        ? p.price * (1 - p.discountPercentage / 100)
        : p.price

      items.push({
        product: p._id,
        productName: p.name.replace(/[<>&"']/g, c => ({ '<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#x27;' }[c])),
        price: appliedPrice,
        quantity: qty,
      })
    }

    if (items.length === 0) {
      return res.status(400).json({ message: 'No valid items in order.' });
    }

    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shippingCost = 24.00;
    const taxes = parseFloat(((subtotal + shippingCost) * 0.21).toFixed(2));
    const total = parseFloat((subtotal + shippingCost + taxes).toFixed(2));

    const order = await Order.create({
      user: req.user._id,
      items,
      shipping: {
        name: shippingName,
        address: shippingAddress,
        city: shippingCity,
        postalCode: shippingPostal,
      },
      paymentMethod,
      subtotal,
      shippingCost,
      taxes,
      total,
    });

    // Atomically decrement stock — prevents race condition overselling
    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updated) {
        await Product.findByIdAndUpdate(item.product, { stock: 0, isActive: false });
      } else if (updated.stock === 0) {
        await Product.findByIdAndUpdate(item.product, { isActive: false });
      }
    }

    // Clear server-side cart after successful order
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

    // Generate premium HTML receipt
    const orderItemsHtml = items.map(i => `
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid #f0eded;">
          <p style="margin: 0; font-weight: bold; color: #1b1c1c;">${i.productName}</p>
          <span style="font-size: 11px; color: #737785;">Qty: ${i.quantity}</span>
        </td>
        <td style="padding: 12px 0; border-bottom: 1px solid #f0eded; text-align: right; font-weight: bold; color: #003b93;">
          €${(i.price * i.quantity).toFixed(2)}
        </td>
      </tr>
    `).join('');

    const htmlExtra = `
      <div style="background: #fbf9f8; border-radius: 8px; padding: 20px; margin-top: 24px;">
        <h3 style="margin: 0 0 16px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #737785;">Receipt Details</h3>
        <table style="width: 100%; border-collapse: collapse;">
          ${orderItemsHtml}
          <tr>
            <td style="padding: 16px 0 4px 0; color: #737785; font-size: 12px;">Subtotal</td>
            <td style="padding: 16px 0 4px 0; text-align: right; color: #1b1c1c; font-size: 12px;">€${subtotal.toFixed(2)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #737785; font-size: 12px;">Shipping</td>
            <td style="padding: 4px 0; text-align: right; color: #1b1c1c; font-size: 12px;">€${shippingCost.toFixed(2)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; border-bottom: 1px solid #f0eded; color: #737785; font-size: 12px;">Taxes</td>
            <td style="padding: 4px 0; border-bottom: 1px solid #f0eded; text-align: right; color: #1b1c1c; font-size: 12px;">€${taxes.toFixed(2)}</td>
          </tr>
          <tr>
            <td style="padding-top: 16px; font-weight: bold; font-size: 16px; color: #1b1c1c;">Total Paid</td>
            <td style="padding-top: 16px; text-align: right; font-weight: bold; font-size: 18px; color: #003b93;">€${total.toFixed(2)}</td>
          </tr>
        </table>
      </div>
    `;

    // Notify customer
    await createNotification({
      userId: req.user._id,
      type: 'order_placed',
      title: 'Order Confirmed!',
      message: `Your order #${order._id.toString().slice(-8).toUpperCase()} has been placed. We'll notify you when it ships.`,
      htmlExtra,
      relatedOrder: order._id,
    });

    // Notify all managers
    await notifyManagers({
      type: 'new_order',
      title: 'New Order Received',
      message: `New order #${order._id.toString().slice(-8).toUpperCase()} from ${req.user.name} (${req.user.email}).`,
      htmlExtra,
      relatedOrder: order._id,
    });

    res.status(201).json({ order, message: 'Order placed successfully!' });
  } catch (error) {
    console.error('Place order error:', error);
    res.status(500).json({ message: 'Server error placing order.' });
  }
});

// ─── GET ALL ORDERS (Manager) — must be before /:id ──
router.get('/all', auth, manager, async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('user', 'name email')
      .populate('items.product', 'name nameIt imageUrl');
    res.json({ orders });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ message: 'Server error fetching all orders.' });
  }
});

// ─── GET USER'S ORDERS ────────────────────────────────
router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.product', 'name nameIt imageUrl');
    res.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Server error fetching orders.' });
  }
});

// ─── GET ORDER DETAILS ────────────────────────────────
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('items.product', 'name nameIt imageUrl');

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Only allow owner or manager
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'manager') {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ message: 'Server error fetching order.' });
  }
});

// ─── UPDATE ORDER STATUS (Manager) ────────────────────
router.put('/:id/status', auth, manager, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['processing', 'confirmed', 'in_transit', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const statusLabels = {
      processing: 'Processing',
      confirmed: 'Confirmed',
      in_transit: 'In Transit',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    };

    await createNotification({
      userId: order.user._id,
      type: 'order_status',
      title: `Order Status Updated`,
      message: `Your order #${order._id.toString().slice(-8).toUpperCase()} status has been updated to: ${statusLabels[status]}.`,
      relatedOrder: order._id,
    });

    res.json({ order, message: `Order status updated to ${statusLabels[status]}.` });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error updating order status.' });
  }
});

// ─── DELETE ORDER (Manager) ───────────────────────────
router.delete('/:id', auth, manager, async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    res.json({ message: 'Order deleted successfully.' });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ message: 'Server error deleting order.' });
  }
});

export default router;
