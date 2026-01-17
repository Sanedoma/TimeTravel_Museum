const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const { checkTimeParadox } = require('../middlewares/timeParadox');
const {
  ListValidCharacters,
  CreateCharacter,
  getACharacter,
  softDeleteCharacter
} = require('../controllers/characters.controller');

// GET /api/v1/characters - Lister tous les personnages actifs
router.get('/', ListValidCharacters);

// POST /api/v1/characters - Créer un nouveau personnage
router.post('/', authenticate, authorize('admin'), checkTimeParadox, CreateCharacter);

// GET /api/v1/characters/:id - Détails d'un personnage
router.get('/:id', getACharacter);

// DELETE /api/v1/characters/:id - Soft delete
router.delete('/:id', authenticate, authorize('admin'), softDeleteCharacter);

module.exports = router;