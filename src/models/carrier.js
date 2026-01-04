import mongoose from 'mongoose';

const CarrierSchema = new mongoose.Schema({
  company_name: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('Carrier', CarrierSchema);