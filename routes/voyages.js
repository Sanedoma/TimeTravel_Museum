const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const {
  ReserverVoyage,
  HistoriqueVoyages,
  AnnulerVoyage,
  TerminerVoyage
} = require('../controllers/voyages.controller');

// POST /api/v1/voyages/reserver - Réserver un voyage
router.post('/reserver', authenticate, ReserverVoyage);

// GET /api/v1/voyages/historique/:userId - Historique des voyages
router.get('/historique/:userId', authenticate, HistoriqueVoyages);

// POST /api/v1/voyages/:id/annuler - Annuler un voyage futur
router.post('/:id/annuler', authenticate, AnnulerVoyage);

// POST /api/v1/voyages/:id/terminer - Terminer un voyage (avec notation)
router.post('/:id/terminer', authenticate, TerminerVoyage);

module.exports = router;