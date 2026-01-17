const mongoose = require('mongoose');

const artefactSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  discoveryYear: {
    type: Number,
    required: true,
    max: new Date().getFullYear()
  },
  century: {
    type: Number
  },
  material: {
    type: String,
    enum: ['pierre', 'métal', 'textile', 'papier', 'numérique'],
    required: true
  },
  character: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Character',
    required: true
  },
  timeline: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Timeline',
    required: true
  },
  value: {
    type: Number,
    min: 0,
    required: true
  },
  virtualLock: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Hook pour calculer le siècle automatiquement
artefactSchema.pre('save', function(next) {
  this.century = Math.ceil(this.discoveryYear / 100);
  next();
});

// Index sur discoveryYear (tri décroissant)
artefactSchema.index({ discoveryYear: -1 });

module.exports = mongoose.model('Artefact', artefactSchema);
// - virtualLock (Date)