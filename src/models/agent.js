import mongoose from 'mongoose';

const AgentSchema = new mongoose.Schema({
  agentName: { 
    type: String, 
    required: true 
  }
}, { timestamps: true });

export default mongoose.model('Agent', AgentSchema);