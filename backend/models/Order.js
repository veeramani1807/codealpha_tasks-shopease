const mongoose = require('mongoose');
const schema = new mongoose.Schema({ orderId: { type: String, unique: true }, user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, name: String, price: Number, quantity: Number }], total: Number, customer: { name: String, phone: String, address: String }, status: { type: String, enum: ['Processing', 'Shipped', 'Delivered', 'Cancelled'], default: 'Processing' } }, { timestamps: true });
module.exports = mongoose.model('Order', schema);
