import mongoose from 'mongoose';

const DocSchema = new mongoose.Schema(
  {
    uploaded: { type: Boolean, default: false },
    url: String,
    name: String, // nom affiché si utile
  },
  { _id: false }
);

const CandidateProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'CandidateUser', unique: true, index: true },

    // 2. Expérience professionnelle
    experience: {
      lastPosition: String,
      company: String,
      duration: String,
      missions: String,
      cvUrl: String,
    },

    // 3. Compétences & domaines recherché
    preferences: {
      sectors: [String],
      functions: [String],
      keySkills: String,
      itLevel: { type: String, enum: ['Débutant', 'Intermédiaire', 'Avancé'], default: 'Intermédiaire' },
      languages: [{ name: String, level: String }], // ex: { name:'Français', level:'C1' }
    },

    // 4. Disponibilités
    availability: {
      contracts: {
        temporaire: { type: Boolean, default: false },
        fixe: { type: Boolean, default: false },
        tempsPartiel: { type: Boolean, default: false },
        tempsPlein: { type: Boolean, default: false },
      },
      availableFrom: Date,
    },

    // 5. Documents
    documents: {
      cv: DocSchema,
      idCopy: DocSchema,
      workPermit: DocSchema,
      avs: DocSchema,
      diplomas: [DocSchema],
      references: [DocSchema],
    },

    // 6. Déclaration & consentement
    consent: {
      agreed: { type: Boolean, default: false },
      place: String,
      date: Date,
      signature: String, // dataURL ou URL du fichier signature
    },

    // 7. Paramètres (ajout non intrusif)
    settings: {
      language: { type: String, enum: ['fr', 'en', 'ar'], default: 'fr' },
      emailNotifications: { type: Boolean, default: true },
      smsNotifications: { type: Boolean, default: false },
      theme: { type: String, enum: ['system', 'light', 'dark'], default: 'system' },
    },
  },
  { timestamps: true }
);

export default mongoose.model('CandidateProfile', CandidateProfileSchema);
