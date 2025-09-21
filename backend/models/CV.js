import mongoose from 'mongoose';

const CVSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  originalname: String,
  filename: String,
  mimetype: String,
  size: Number,
}, { timestamps: true });

export const CV = mongoose.models.CV || mongoose.model('CV', CVSchema);
export default CV;
