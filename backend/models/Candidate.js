import mongoose from 'mongoose';
const CandidateSchema = new mongoose.Schema({
  fullName: String,
  email: String,
  phone: String,
  message: String,
  cvPath: String
}, { timestamps: true });
export default mongoose.model('Candidate', CandidateSchema);
