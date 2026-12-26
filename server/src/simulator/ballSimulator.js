const Match = require("../models/Match");
const Ball = require("../models/Ball");
const { broadcastToMatch } = require("../websocket/wsServer");

const BATTERS = ["V. Kohli", "R. Sharma", "S. Yadav", "H. Pandya", "R. Jadeja"];
const BOWLERS = ["J. Bumrah", "M. Starc", "P. Cummins", "R. Rashid"];

let simulatorTimer = null;
let hooks = {
  onBallCreated: null,
  onOverCompleted: null,
};

function configureSimulatorHooks(nextHooks = {}) {
  hooks = { ...hooks, ...nextHooks };
}

function pickWeighted(items) {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item.value;
  }
  return items[0].value;
}

async function emitInningsSummary(matchId, innings, balls) {
  const runs = balls.reduce((s, b) => s + (b.runsBatter || 0) + (b.extras || 0), 0);
  const wickets = balls.filter((b) => b.isWicket).length;
  const boundaries = balls.filter((b) => b.runsBatter === 4 || b.runsBatter === 6).length;
  const highlights = [
    `Total: ${runs}/${wickets}`,
    `Boundaries hit: ${boundaries}`,
    `Deliveries faced: ${balls.length}`,
  ];
  broadcastToMatch(matchId, {
    type: "innings_summary",
    innings,
    highlights,
  });
}

async function emitSimulatedBall(matchId = "demo") {
  const match = await Match.findOne({ matchId });
  if (!match || match.status !== "live") return null;

  const prevBalls = await Ball.find({ matchId, innings: match.currentInnings }).lean();
  const legalCount = prevBalls.filter((b) => b.isLegal).length;
  const over = Math.floor(legalCount / 6);

  if (over >= match.oversLimit) {
    await emitInningsSummary(matchId, match.currentInnings, prevBalls);
    if (match.currentInnings === 1) {
      match.currentInnings = 2;
      match.completedOvers = 0;
      await match.save();
      return emitSimulatedBall(matchId);
    }

    await Ball.deleteMany({ matchId });
    match.currentInnings = 1;
    match.completedOvers = 0;
    match.lastSeq = 0;
    await match.save();
    return emitSimulatedBall(matchId);
  }

  const outcome = pickWeighted([
    { weight: 32, value: { runsBatter: 0, extras: 0, extraType: "none", isLegal: true, isWicket: false, wicketType: null } },
    { weight: 28, value: { runsBatter: 1, extras: 0, extraType: "none", isLegal: true, isWicket: false, wicketType: null } },
    { weight: 12, value: { runsBatter: 2, extras: 0, extraType: "none", isLegal: true, isWicket: false, wicketType: null } },
    { weight: 12, value: { runsBatter: 4, extras: 0, extraType: "none", isLegal: true, isWicket: false, wicketType: null } },
    { weight: 7, value: { runsBatter: 6, extras: 0, extraType: "none", isLegal: true, isWicket: false, wicketType: null } },
    { weight: 5, value: { runsBatter: 0, extras: 1, extraType: "wide", isLegal: false, isWicket: false, wicketType: null } },
    { weight: 4, value: { runsBatter: 0, extras: 0, extraType: "none", isLegal: true, isWicket: true, wicketType: "caught" } },
  ]);

  const updatedMatch = await Match.findOneAndUpdate(
    { matchId },
    { $inc: { lastSeq: 1 } },
    { new: true }
  );

  const ballDoc = await Ball.create({
    matchId,
    seq: updatedMatch.lastSeq,
    innings: match.currentInnings,
    over,
    ballInOver: (legalCount % 6) + (outcome.isLegal ? 1 : 0),
    batter: BATTERS[legalCount % BATTERS.length],
    bowler: BOWLERS[over % BOWLERS.length],
    ...outcome,
  });

  broadcastToMatch(matchId, { type: "ball", seq: ballDoc.seq, ball: ballDoc });

  if (typeof hooks.onBallCreated === "function") {
    hooks.onBallCreated(ballDoc);
  }

  const newLegalCount = legalCount + (outcome.isLegal ? 1 : 0);
  if (outcome.isLegal && newLegalCount % 6 === 0) {
    const completedOver = newLegalCount / 6 - 1;
    await Match.updateOne({ matchId }, { $set: { completedOvers: completedOver + 1 } });
    if (typeof hooks.onOverCompleted === "function") {
      await hooks.onOverCompleted(matchId, match.currentInnings, completedOver);
    }
  }

  return ballDoc;
}

function startDemoSimulator(intervalMs = 2800) {
  if (simulatorTimer) clearInterval(simulatorTimer);
  simulatorTimer = setInterval(() => {
    emitSimulatedBall("demo").catch((err) => console.error("[sim]", err.message));
  }, intervalMs);
}

module.exports = {
  configureSimulatorHooks,
  emitSimulatedBall,
  startDemoSimulator,
};
