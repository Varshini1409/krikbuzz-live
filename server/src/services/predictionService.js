const Ball = require("../models/Ball");
const Prediction = require("../models/Prediction");
const { broadcastToMatch } = require("../websocket/wsServer");

const BUCKETS = ["0-5", "6-10", "11+"];

function runsToBucket(runs) {
  if (runs <= 5) return "0-5";
  if (runs <= 10) return "6-10";
  return "11+";
}

function scoreBucket(predicted, actual) {
  if (predicted === actual) return 10;
  const i = BUCKETS.indexOf(predicted);
  const j = BUCKETS.indexOf(actual);
  if (i !== -1 && j !== -1 && Math.abs(i - j) === 1) return 3;
  return 0;
}

async function scoreCompletedOver(matchId, innings, over) {
  const balls = await Ball.find({ matchId, innings, over }).lean();
  const totalRuns = balls.reduce(
    (sum, b) => sum + (b.runsBatter || 0) + (b.extras || 0),
    0
  );
  const actualBucket = runsToBucket(totalRuns);

  const preds = await Prediction.find({ matchId, innings, over, scored: false });
  for (const p of preds) {
    p.points = scoreBucket(p.bucket, actualBucket);
    p.scored = true;
    await p.save();
  }

  if (preds.length > 0) {
    broadcastToMatch(matchId, {
      type: "leaderboard_update",
      innings,
      over,
      actualBucket,
    });
  }
}

async function getLeaderboard(matchId) {
  return Prediction.aggregate([
    { $match: { matchId, scored: true } },
    {
      $group: {
        _id: "$userId",
        userName: { $first: "$userName" },
        totalPoints: { $sum: "$points" },
        predictionsCount: { $sum: 1 },
      },
    },
    { $sort: { totalPoints: -1, predictionsCount: -1 } },
    { $limit: 50 },
  ]);
}

module.exports = {
  runsToBucket,
  scoreBucket,
  scoreCompletedOver,
  getLeaderboard,
};
