const Match = require("../models/Match");
const Prediction = require("../models/Prediction");
const { getLeaderboard } = require("../services/predictionService");

const VALID_BUCKETS = new Set(["0-5", "6-10", "11+"]);

async function createPrediction(req, res) {
  const { innings, over, bucket } = req.body || {};
  if (!VALID_BUCKETS.has(bucket)) {
    return res.status(400).json({ error: "bucket must be 0-5, 6-10, or 11+" });
  }

  const match = await Match.findOne({ matchId: req.params.id });
  if (!match) {
    return res.status(404).json({ error: "Match not found" });
  }

  if (
    innings < match.currentInnings ||
    (innings === match.currentInnings && over <= match.completedOvers)
  ) {
    return res.status(409).json({ error: "Predictions for this over are locked" });
  }

  try {
    const prediction = await Prediction.create({
      matchId: req.params.id,
      userId: req.user.id,
      userName: req.user.name,
      innings,
      over,
      bucket,
    });
    return res.status(201).json({ prediction });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ error: "Only one prediction per fan per over" });
    }
    throw err;
  }
}

async function leaderboard(req, res) {
  const rows = await getLeaderboard(req.params.id);
  return res.json({ leaderboard: rows });
}

module.exports = { createPrediction, leaderboard };
