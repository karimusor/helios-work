import mongoose from 'mongoose';

const CvSubmissionSchema = new mongoose.Schema(
  {
    // Infos du candidat
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    message: String,

    // Fichier éventuel
    originalName: String,         // libellé affiché (ex: titre d’offre)
    filename: String,             // nom de fichier local (uploads)
    fileUrl: String,              // URL absolue (si CV déjà stocké ailleurs)
    size: Number,
    mime: String,

    // Liaisons pour retrouver l’application à coup sûr
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
    candidateId:   { type: mongoose.Schema.Types.ObjectId, ref: 'CandidateUser' },
    offerId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Offer' },

    // Décision RH
    decision: { type: String, enum: ['accepted', 'rejected', null], default: null },
    decidedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('CvSubmission', CvSubmissionSchema);
