import mongoose from 'mongoose';

const ItemSchema = new mongoose.Schema({
  // ❌ unique: true ain kala! Eka thama case eka!
  code: { type: String, default: '' },
  name: String,
  itemName: String,
  category: String,
  quantity: { type: Number, default: 0 },
  stock: Number,
  price: Number,
  unitPrice: Number,
  store: String,
  storeName: String,
  status: { type: String, default: 'In Stock' },
}, { timestamps: true });

export default mongoose.model('Item', ItemSchema);