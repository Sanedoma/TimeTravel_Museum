const express = require('express');
const router = express.Router();
const {
  DensiteTemporelle,
  TopPersonnages,
  VoyagesPopulaires
} = require('../controllers/stats.controller');

// GET /api/v1/stats/densite-temporelle
router.get('/densite-temporelle', DensiteTemporelle);

// GET /api/v1/stats/top-personnages
router.get('/top-personnages', TopPersonnages);

// GET /api/v1/stats/voyages-populaires
router.get('/voyages-populaires', VoyagesPopulaires);

module.exports = router;