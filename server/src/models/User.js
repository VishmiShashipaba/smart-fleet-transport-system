import mongoose from 'mongoose';
const UserSchema = new mongoose.Schema({ name: String, email: String, role: { type: String, default: 'Staff' }, store: String, storeName: String, status: { type: String, default: 'Active' } }, { timestamps: true });
export default mongoose.model('User', UserSchema);