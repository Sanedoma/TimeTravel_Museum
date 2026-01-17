const Character = require('../models/Character');

async function ListValidCharacters(req, res) {
  try {
    const characters = await Character.find({ virtualLock: null }).populate('timeline', 'name');
    res.json(characters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function CreateCharacter(req, res) {
  try {
    const character = new Character(req.body);
    await character.save();
    await character.populate('timeline', 'name');
    res.status(201).json(character);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function getACharacter(req, res) {
  try {
    const character = await Character.findById(req.params.id).populate('timeline', 'name');
    if (!character || character.virtualLock) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }
    res.json(character);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function softDeleteCharacter(req, res) {
  try {
    const character = await Character.findById(req.params.id);
    if (!character) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }
    character.virtualLock = new Date();
    await character.save();
    res.json({ message: 'Personnage supprimé' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  ListValidCharacters,
  CreateCharacter,
  getACharacter,
  softDeleteCharacter
};