const mongoose = require('mongoose');
const schema = new mongoose.Schema({ name: { type: String, required: true, trim: true }, description: { type: String, required: true }, price: { type: Number, min: 0, required: true }, category: { type: String, required: true }, imageUrl: { type: String, required: true }, stock: { type: Number, min: 0, default: 0 }, rating: { type: Number, min: 0, max: 5, default: 4.5 }, featured: { type: Boolean, default: false } }, { timestamps: true });
module.exports = mongoose.model('Product', schema);
