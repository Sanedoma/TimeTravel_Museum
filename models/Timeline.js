const mongoose = require('mongoose');

const timelineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  startYear: {
    type: Number,
    min: -3000,
    max: 2024,
    required: true
  },
  endYear: {
    type: Number,
    required: true,
    validate: {
      validator: function(value) {
        return value >= this.startYear;
      },
      message: 'endYear doit être supérieur ou égal à startYear'
    }
  },
  era: {
    type: String,
    enum: ['Antiquité', 'Moyen-Âge', 'Renaissance', 'Moderne', 'Contemporain'],
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  virtualLock: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Index unique sur name pour les timelines actives
timelineSchema.index({ name: 1 }, { unique: true, partialFilterExpression: { isActive: true } });

// Méthode statique pour trouver les timelines actives
timelineSchema.statics.findActive = function() {
  return this.find({ isActive: true, virtualLock: null });
};

module.exports = mongoose.model('Timeline', timelineSchema);