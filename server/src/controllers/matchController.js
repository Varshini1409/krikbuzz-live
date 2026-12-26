const Match = require("../models/Match");
const Ball = require("../models/Ball");
const { emitSimulatedBall } = require("../simulator/ballSimulator");

function computeScorecard(balls) {
  let runs = 0;
  let wickets = 0;
  let legalBalls = 0;

  for (const b of balls) {
    runs += (b.runsBatter || 0) + (b.extras || 0);
    if (b.isWicket) wickets += 1;
    if (b.isLegal) legalBalls += 1;
  }

  const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
  const runRate = legalBalls > 0 ? Number((runs / (legalBalls / 6)).toFixed(2)) : 0;
  return { runs, wickets, legalBalls, overs, runRate };
}

async function listMatches(_req, res) {
  const matches = await Match.find().lean();
  const enriched = await Promise.all(
    matches.map(async (m) => {
      const balls = await Ball.find({ matchId: m.matchId, innings: m.currentInnings }).lean();
      return { ...m, scorecard: computeScorecard(balls) };
    })
  );
  return res.json({ matches: enriched });
}

async function getBalls(req, res) {
  const since = Number.parseInt(req.query.since || "0", 10) || 0;
  const balls = await Ball.find({ matchId: req.params.id, seq: { $gt: since } })
    .sort({ seq: 1 })
    .lean();
  return res.json({ balls });
}

async function simulateBall(req, res) {
  const ball = await emitSimulatedBall(req.params.id);
  if (!ball) {
    return res.status(404).json({ error: "Match not found or not live" });
  }
  return res.status(201).json({ ball });
}

module.exports = { listMatches, getBalls, simulateBall, computeScorecard };
