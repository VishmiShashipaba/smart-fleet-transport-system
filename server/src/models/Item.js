import mongoose from 'mongoose';
const ItemSchema = new mongoose.Schema({
  code: { type: String, default: '' },
  name: String,
  itemName: String,
  category: String,
  quantity: { type: Number, default: 0 },
  unit: String,
  price: Number,
  status: { type: String, default: 'In Stock' }
}, { timestamps: true });
export default mongoose.models.Item || mongoose.model('Item', ItemSchema);
