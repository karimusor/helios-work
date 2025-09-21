// backend/models/Offer.js
import mongoose from 'mongoose';

const stringArray = { type: [String], default: [] };

const OfferSchema = new mongoose.Schema(
  {
    // Carte / liste
    title:       { type: String, required: true },
    location:    { type: String, default: '' },
    description: { type: String, default: '' },

    // Détails du pop-up (optionnels)
    contractType: { type: String, default: '' },
    sector:       { type: String, default: '' },

    // ✅ listes -> évite CastError si le front envoie un tableau
    missions: stringArray,
    profile:  stringArray,
    benefits: stringArray,

    // Bannière
    imageUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

OfferSchema.index({ createdAt: -1 });

const Offer = mongoose.models.Offer || mongoose.model('Offer', OfferSchema);
export default Offer;
