import mongoose from 'mongoose';

const AccountSchema = new mongoose.Schema({
  accountName: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('Account', AccountSchema);