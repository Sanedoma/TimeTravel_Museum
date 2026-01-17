const Voyage = require('../models/Voyage');
const Timeline = require('../models/Timeline');
const Character = require('../models/Character');

async function ReserverVoyage(req, res) {
  try {
    const { timelineId, characterId, dateVoyage, userId } = req.body;

    // Vérifier que timeline et character existent et sont actifs
    const timeline = await Timeline.findById(timelineId);
    if (!timeline || !timeline.isActive || timeline.virtualLock) {
      return res.status(400).json({ error: 'Timeline invalide ou inactive' });
    }

    const character = await Character.findById(characterId);
    if (!character || character.virtualLock) {
      return res.status(400).json({ error: 'Character invalide' });
    }

    // Vérifier que le character appartient à la timeline
    if (character.timeline.toString() !== timelineId) {
      return res.status(400).json({ error: 'Le personnage n\'appartient pas à cette timeline' });
    }

    // Vérifier la limite de 3 voyages futurs par utilisateur
    const futureVoyages = await Voyage.countDocuments({
      user: userId,
      dateVoyage: { $gte: new Date() },
      status: 'programmé'
    });
    if (futureVoyages >= 3) {
      return res.status(400).json({ error: 'Limite de 3 voyages futurs atteinte' });
    }

    // Créer le voyage
    const voyage = new Voyage({
      user: userId,
      timeline: timelineId,
      character: characterId,
      dateVoyage: new Date(dateVoyage)
    });

    await voyage.save();
    res.status(201).json(voyage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function HistoriqueVoyages(req, res) {
  try {
    const voyages = await Voyage.find({
      user: req.params.userId,
      status: { $in: ['terminé', 'annulé'] }
    })
    .populate('timeline', 'name era')
    .populate('character', 'name role')
    .sort({ dateVoyage: -1 });

    res.json(voyages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function AnnulerVoyage(req, res) {
  try {
    const voyage = await Voyage.findById(req.params.id);
    if (!voyage) {
      return res.status(404).json({ error: 'Voyage non trouvé' });
    }

    if (voyage.status !== 'programmé' || voyage.dateVoyage < new Date()) {
      return res.status(400).json({ error: 'Impossible d\'annuler ce voyage' });
    }

    voyage.status = 'annulé';
    await voyage.save();
    res.json(voyage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function TerminerVoyage(req, res) {
  try {
    const { rating } = req.body;
    const voyage = await Voyage.findById(req.params.id);
    if (!voyage || voyage.status !== 'programmé') {
      return res.status(404).json({ error: 'Voyage non trouvé ou déjà terminé' });
    }

    voyage.status = 'terminé';
    if (rating) voyage.rating = rating;
    await voyage.save();
    res.json(voyage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  ReserverVoyage,
  HistoriqueVoyages,
  AnnulerVoyage,
  TerminerVoyage
};