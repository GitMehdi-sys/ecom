import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
  },
  productName: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  items: [orderItemSchema],
  status: {
    type: String,
    enum: ['processing', 'confirmed', 'in_transit', 'delivered', 'cancelled'],
    default: 'processing',
  },
  shipping: {
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'paypal'],
    required: true,
  },
  subtotal: { type: Number, required: true },
  shippingCost: { type: Number, default: 24.00 },
  taxes: { type: Number, required: true },
  total: { type: Number, required: true },
}, {
  timestamps: true,
});

const Order = mongoose.model('Order', orderSchema);
export default Order;
