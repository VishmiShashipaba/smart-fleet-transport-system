import mongoose from 'mongoose';
const StoreSchema = new mongoose.Schema({ name: String, storeName: String, location: String, address: String, manager: String, managerName: String, phone: String, contact: String, status: { type: String, default: 'Active' } }, { timestamps: true });
export default mongoose.model('Store', StoreSchema);