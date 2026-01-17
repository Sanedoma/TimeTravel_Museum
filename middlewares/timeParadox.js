const Character = require('../models/Character');
const Artefact = require('../models/Artefact');

// Middleware pour vérifier les paradoxes temporels
const checkTimeParadox = async (req, res, next) => {
  try {
    // Pour les personnages : vérifier birthYear <= deathYear
    if (req.body.birthYear && req.body.deathYear && req.body.birthYear > req.body.deathYear) {
      return res.status(400).json({ error: 'Paradoxe temporel : naissance après décès' });
    }

    // Pour les artefacts : vérifier que le personnage associé est né avant la découverte
    if (req.body.character && req.body.discoveryYear) {
      const character = await Character.findById(req.body.character);
      if (character && character.birthYear > req.body.discoveryYear) {
        return res.status(400).json({ error: 'Paradoxe temporel : artefact découvert avant naissance du personnage' });
      }
    }

    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { checkTimeParadox };