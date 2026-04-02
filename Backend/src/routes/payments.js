import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import Product from '../models/Product.js';

const router = Router();

const STRIPE_ENABLED = !!process.env.STRIPE_SECRET_KEY &&
  process.env.STRIPE_SECRET_KEY !== 'sk_test_your_stripe_key';

const PAYPAL_ENABLED = !!process.env.PAYPAL_CLIENT_ID &&
  !!process.env.PAYPAL_CLIENT_SECRET &&
  process.env.PAYPAL_CLIENT_ID !== 'your_paypal_client_id';

// Lazy-load Stripe only if configured
let stripe = null;
if (STRIPE_ENABLED) {
  try {
    const { default: Stripe } = await import('stripe');
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    console.log('✅ Stripe initialized');
  } catch {
    console.warn('⚠️  Stripe package not installed — card payments disabled');
  }
}

// Lazy-load PayPal only if configured
let paypalClient = null;
if (PAYPAL_ENABLED) {
  try {
    const sdk = await import('@paypal/checkout-server-sdk');
    const env = process.env.NODE_ENV === 'production'
      ? new sdk.core.LiveEnvironment(process.env.PAYPAL_CLIENT_ID, process.env.PAYPAL_CLIENT_SECRET)
      : new sdk.core.SandboxEnvironment(process.env.PAYPAL_CLIENT_ID, process.env.PAYPAL_CLIENT_SECRET);
    paypalClient = new sdk.core.PayPalHttpClient(env);
    console.log('✅ PayPal initialized');
  } catch {
    console.warn('⚠️  PayPal package not installed — PayPal payments disabled');
  }
}

// Calculate order total securely on backend
const calculateTotal = async (frontendItems) => {
  if (!frontendItems || !Array.isArray(frontendItems) || frontendItems.length === 0) return 0;
  const ids = frontendItems.map(i => i.id || i._id).filter(Boolean);
  const products = await Product.find({ _id: { $in: ids } });
  const productMap = Object.fromEntries(products.map(p => [p._id.toString(), p]));
  let subtotal = 0;
  for (const item of frontendItems) {
    const product = productMap[(item.id || item._id)?.toString()];
    if (!product) continue;
    const qty = parseInt(item.qty) || 1;
    const price = product.discountPercentage > 0
      ? product.price * (1 - product.discountPercentage / 100)
      : product.price;
    subtotal += price * qty;
  }
  const shippingCost = 24.00;
  const taxes = parseFloat(((subtotal + shippingCost) * 0.21).toFixed(2));
  return parseFloat((subtotal + shippingCost + taxes).toFixed(2));
};

// ─── STRIPE: CREATE PAYMENT INTENT ────────────────────
router.post('/stripe/create-intent', auth, async (req, res) => {
  if (!stripe) {
    return res.status(503).json({ message: 'Card payments are not configured yet. Please use another payment method or contact support.' });
  }
  try {
    const { items } = req.body;
    const total = await calculateTotal(items);
    if (total <= 0) return res.status(400).json({ message: 'Cart is empty or invalid.' });
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(total * 100),
      currency: 'eur',
      automatic_payment_methods: { enabled: true },
      metadata: { userId: req.user._id.toString() },
    });
    res.json({ clientSecret: paymentIntent.client_secret, total });
  } catch (error) {
    console.error('Stripe intent error:', error);
    res.status(500).json({ message: 'Error initiating Stripe payment.' });
  }
});

// ─── PAYPAL: CREATE ORDER ─────────────────────────────
router.post('/paypal/create-order', auth, async (req, res) => {
  if (!paypalClient) {
    return res.status(503).json({ message: 'PayPal payments are not configured yet. Please use another payment method or contact support.' });
  }
  try {
    const sdk = await import('@paypal/checkout-server-sdk');
    const { items } = req.body;
    const total = await calculateTotal(items);
    if (total <= 0) return res.status(400).json({ message: 'Cart is empty or invalid.' });
    const request = new sdk.orders.OrdersCreateRequest();
    request.prefer('return=representation');
    request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [{ amount: { currency_code: 'EUR', value: total.toFixed(2) } }],
    });
    const order = await paypalClient.execute(request);
    res.json({ id: order.result.id, total });
  } catch (error) {
    console.error('PayPal create order error:', error);
    res.status(500).json({ message: 'Error initiating PayPal payment.' });
  }
});

// ─── PAYPAL: CAPTURE ORDER ────────────────────────────
router.post('/paypal/capture-order', auth, async (req, res) => {
  if (!paypalClient) {
    return res.status(503).json({ message: 'PayPal payments are not configured yet.' });
  }
  try {
    const sdk = await import('@paypal/checkout-server-sdk');
    const { orderID } = req.body;
    const request = new sdk.orders.OrdersCaptureRequest(orderID);
    request.requestBody({});
    const capture = await paypalClient.execute(request);
    if (capture.result.status === 'COMPLETED') {
      res.json({ success: true });
    } else {
      res.status(400).json({ message: 'Payment not completed.', status: capture.result.status });
    }
  } catch (error) {
    console.error('PayPal capture error:', error);
    res.status(500).json({ message: 'Error capturing PayPal payment.' });
  }
});

export default router;
