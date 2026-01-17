const Character = require('../models/Character');
const Artefact = require('../models/Artefact');
const Voyage = require('../models/Voyage');
const Timeline = require('../models/Timeline');

async function DensiteTemporelle(req, res) {
  try {
    const charactersByCentury = await Character.aggregate([
      {
        $group: {
          _id: { $ceil: { $divide: ['$birthYear', 100] } },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    const artefactsByCentury = await Artefact.aggregate([
      {
        $group: {
          _id: '$century',
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    const importanceByTimeline = await Character.aggregate([
      {
        $group: {
          _id: '$timeline',
          avgImportance: { $avg: '$importanceScore' }
        }
      },
      {
        $lookup: {
          from: 'timelines',
          localField: '_id',
          foreignField: '_id',
          as: 'timeline'
        }
      },
      { $unwind: '$timeline' },
      { $project: { name: '$timeline.name', avgImportance: 1 } }
    ]);

    res.json({
      charactersByCentury,
      artefactsByCentury,
      importanceByTimeline
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function TopPersonnages(req, res) {
  try {
    const topCharacters = await Character.aggregate([
      { $sort: { importanceScore: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'artefacts',
          localField: '_id',
          foreignField: 'character',
          as: 'artefacts'
        }
      },
      {
        $addFields: {
          artefactCount: { $size: '$artefacts' }
        }
      },
      {
        $project: {
          name: 1,
          importanceScore: 1,
          artefactCount: 1
        }
      }
    ]);

    res.json(topCharacters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function VoyagesPopulaires(req, res) {
  try {
    const popularTimelines = await Voyage.aggregate([
      { $match: { status: 'terminé' } },
      {
        $group: {
          _id: '$timeline',
          totalVoyages: { $sum: 1 },
          avgRating: { $avg: '$rating' }
        }
      },
      {
        $lookup: {
          from: 'timelines',
          localField: '_id',
          foreignField: '_id',
          as: 'timeline'
        }
      },
      { $unwind: '$timeline' },
      { $sort: { totalVoyages: -1 } },
      { $limit: 10 },
      {
        $project: {
          name: '$timeline.name',
          totalVoyages: 1,
          avgRating: 1
        }
      }
    ]);

    res.json(popularTimelines);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  DensiteTemporelle,
  TopPersonnages,
  VoyagesPopulaires
};