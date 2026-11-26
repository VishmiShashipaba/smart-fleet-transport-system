import mongoose from 'mongoose';
const StoreSchema = new mongoose.Schema({
  name: String,
  storeName: String,
  location: String,
  address: String,
  manager: String,
  phone: String,
  status: { type: String, default: 'Active' }
}, { timestamps: true });
export default mongoose.models.Store || mongoose.model('Store', StoreSchema);
