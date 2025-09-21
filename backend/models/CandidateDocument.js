// backend/models/CandidateDocument.js
import mongoose from 'mongoose';

const CandidateDocumentSchema = new mongoose.Schema(
  {
    // réf. au compte candidat (CandidateUser)
    candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'CandidateUser', required: true },

    title:        { type: String, default: '' },
    type:         { type: String, enum: ['fiche_de_paie', 'heures', 'autre'], default: 'autre' },
    period:       { type: String, default: '' },          // ex: "2025-09"
    filename:     { type: String, required: true },       // nom sur disque
    originalname: { type: String, required: true },       // nom original
    mimetype:     { type: String, required: true },
    size:         { type: Number, required: true },
    uploadedAt:   { type: Date, default: Date.now },
  },
  { timestamps: true }
);

CandidateDocumentSchema.index({ candidateId: 1, uploadedAt: -1 });

export default mongoose.models.CandidateDocument ||
  mongoose.model('CandidateDocument', CandidateDocumentSchema);
