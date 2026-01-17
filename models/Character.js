const mongoose = require('mongoose');

const characterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  birthYear: {
    type: Number,
    required: true
  },
  deathYear: {
    type: Number,
    validate: {
      validator: function(value) {
        return !value || value >= this.birthYear;
      },
      message: 'deathYear doit être supérieur ou égal à birthYear'
    }
  },
  timeline: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Timeline',
    required: true
  },
  role: {
    type: String,
    enum: ['souverain', 'scientifique', 'artiste', 'explorateur', 'révolutionnaire'],
    required: true
  },
  importanceScore: {
    type: Number,
    min: 1,
    max: 100,
    required: true
  },
  virtualLock: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Index composé sur timeline + birthYear
characterSchema.index({ timeline: 1, birthYear: 1 });

// Virtual pour calculer l'âge
characterSchema.virtual('age').get(function() {
  if (this.deathYear) {
    return this.deathYear - this.birthYear;
  }
  return new Date().getFullYear() - this.birthYear;
});

module.exports = mongoose.model('Character', characterSchema);