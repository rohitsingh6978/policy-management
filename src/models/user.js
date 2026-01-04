import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  firstname: { type: String, required: true },
  dob: { type: String },
  address: { type: String },
  phone: { type: String },
  state: { type: String },
  zip: { type: String },
  email: { type: String, unique: true, required: true },
  gender: { type: String },
  userType: { type: String }
}, { timestamps: true });

export default mongoose.model('User', UserSchema);