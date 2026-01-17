const mongoose = require('mongoose');

const voyageSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  timeline: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Timeline',
    required: true
  },
  character: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Character',
    required: true
  },
  dateVoyage: {
    type: Date,
    required: true,
    min: Date.now
  },
  status: {
    type: String,
    enum: ['programmé', 'terminé', 'annulé'],
    default: 'programmé'
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour optimiser les requêtes
voyageSchema.index({ user: 1, dateVoyage: -1 });
voyageSchema.index({ status: 1 });

module.exports = mongoose.model('Voyage', voyageSchema);