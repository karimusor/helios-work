import mongoose from 'mongoose';

const LeadSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['cv', 'partner'], required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    message: String,
  },
  { timestamps: true }
);

export default mongoose.model('Lead', LeadSchema);
