import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const candidateUserSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    email:       { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
    phone:       { type: String, trim: true },
    passwordHash:{ type: String, required: true },
  },
  { timestamps: true }
);

candidateUserSchema.methods.comparePassword = function (pwd) {
  return bcrypt.compare(pwd, this.passwordHash);
};

export default mongoose.model('CandidateUser', candidateUserSchema);
