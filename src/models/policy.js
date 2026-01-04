import mongoose from 'mongoose';

const PolicySchema = new mongoose.Schema({
  policy_number: { type: String, required: true },
  policy_start_date: { type: Date },
  policy_end_date: { type: Date },
  // References as per Task 1 (collection IDs)
  categoryId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Category',
    required: true 
  },
  companyId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Carrier',
    required: true 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  }
}, { timestamps: true });

export default mongoose.model('Policy', PolicySchema);