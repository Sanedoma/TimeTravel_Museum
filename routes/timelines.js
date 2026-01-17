const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const {
  ListActiveTimelines,
  CreateTimeline,
  getATimeline,
  softDeleteTimeline
} = require('../controllers/timelines.controller');

// GET /api/v1/timelines - Lister toutes les timelines actives
router.get('/', ListActiveTimelines);

// POST /api/v1/timelines - Créer une nouvelle timeline (admin)
router.post('/', authenticate, authorize('admin'), CreateTimeline);

// GET /api/v1/timelines/:id - Détails d'une timeline
router.get('/:id', getATimeline);

// DELETE /api/v1/timelines/:id - Soft delete
router.delete('/:id', authenticate, authorize('admin'), softDeleteTimeline);

module.exports = router;