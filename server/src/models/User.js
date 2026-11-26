import mongoose from 'mongoose';
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  role: { type: String, default: 'Staff' },
  store: String,
  status: { type: String, default: 'Active' }
}, { timestamps: true });
export default mongoose.models.User || mongoose.model('User', UserSchema);
