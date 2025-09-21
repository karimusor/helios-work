// backend/models/Application.js
import mongoose from 'mongoose';

const { Schema } = mongoose;

const ApplicationSchema = new Schema(
  {
    // Références
    candidateId: { type: Schema.Types.ObjectId, ref: 'CandidateUser', index: true, required: true },
    offerId:     { type: Schema.Types.ObjectId, ref: 'Offer', default: null },

    // Snapshot au moment de la candidature
    name:  { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },

    // Lien vers le CV si dispo (documents.cv.url prioritaire, sinon experience.cvUrl)
    cvUrl: { type: String, default: '' },

    // 🔑 Statut suivi et date de décision (utilisés par l'espace candidat)
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
      index: true,
    },
    decidedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Application', ApplicationSchema);
