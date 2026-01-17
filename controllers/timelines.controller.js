const Timeline = require('../models/Timeline');

async function ListActiveTimelines(req, res) {
  try {
    const timelines = await Timeline.findActive();
    res.json(timelines);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function CreateTimeline(req, res) {
  try {
    const timeline = new Timeline(req.body);
    await timeline.save();
    res.status(201).json(timeline);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function getATimeline(req, res) {
  try {
    const timeline = await Timeline.findById(req.params.id);
    if (!timeline || timeline.virtualLock) {
      return res.status(404).json({ error: 'Timeline non trouvée' });
    }
    res.json(timeline);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function softDeleteTimeline(req, res) {
  try {
    const timeline = await Timeline.findById(req.params.id);
    if (!timeline) {
      return res.status(404).json({ error: 'Timeline non trouvée' });
    }
    timeline.virtualLock = new Date();
    await timeline.save();
    res.json({ message: 'Timeline supprimée' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  ListActiveTimelines,
  CreateTimeline,
  getATimeline,
  softDeleteTimeline
};