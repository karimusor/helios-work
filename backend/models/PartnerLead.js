import mongoose from 'mongoose';
const PartnerLeadSchema = new mongoose.Schema({
  company: String,
  contact: String,
  email: String,
  phone: String,
  message: String
}, { timestamps: true });
export default mongoose.model('PartnerLead', PartnerLeadSchema);
