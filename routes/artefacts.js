const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const { checkTimeParadox } = require('../middlewares/timeParadox');
const {
  ListValidArtefact,
  CreateArtefact,
  getAnArtefact,
  softDelete
} = require('../controllers/artefacts.controller');

// GET /api/v1/artefacts - Lister tous les artefacts actifs
router.get('/', ListValidArtefact);

// POST /api/v1/artefacts - Créer un nouvel artefact
router.post('/', authenticate, checkTimeParadox, authorize('admin'), CreateArtefact);

// GET /api/v1/artefacts/:id - Détails d'un artefact
router.get('/:id', getAnArtefact);

// DELETE /api/v1/artefacts/:id - Soft delete
router.delete('/:id', authenticate, authorize('admin'), softDelete);

module.exports = router;