import mongoose from 'mongoose';

const PartnerRequestSchema = new mongoose.Schema({
  name: String,
  company: String,
  email: String,
  phone: String,
  message: String,
  originalname: String,
  filename: String,
  mimetype: String,
  size: Number,
}, { timestamps: true });

export const PartnerRequest = mongoose.models.PartnerRequest || mongoose.model('PartnerRequest', PartnerRequestSchema);
export default PartnerRequest;
