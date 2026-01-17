const Artefact = require('../models/Artefact');

async function ListValidArtefact(req, res) {
  try {
    const artefacts = await Artefact.find({ virtualLock: null })
      .populate('character', 'name')
      .populate('timeline', 'name');
    res.json(artefacts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function CreateArtefact(req, res) {
  try {
    const artefact = new Artefact(req.body);
    await artefact.save();
    await artefact.populate('character', 'name');
    await artefact.populate('timeline', 'name');
    res.status(201).json(artefact);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function getAnArtefact(req, res) {
  try {
    const artefact = await Artefact.findById(req.params.id)
      .populate('character', 'name')
      .populate('timeline', 'name');
    if (!artefact || artefact.virtualLock) {
      return res.status(404).json({ error: 'Artefact non trouvé' });
    }
    res.json(artefact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function softDelete(req, res) {
  try {
    const artefact = await Artefact.findById(req.params.id);
    if (!artefact) {
      return res.status(404).json({ error: 'Artefact non trouvé' });
    }
    artefact.virtualLock = new Date();
    await artefact.save();
    res.json({ message: 'Artefact supprimé' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  ListValidArtefact,
  CreateArtefact,
  getAnArtefact,
  softDelete
};