const Ball = require("../models/Ball");
const { generateText } = require("../services/aiService");

async function askMatch(req, res) {
  const question = String((req.body && req.body.question) || "").trim();
  if (!question) {
    return res.status(400).json({ error: "question is required" });
  }

  const balls = await Ball.find({ matchId: req.params.id }).sort({ seq: 1 }).lean();
  const batterStats = {};
  const bowlerStats = {};
  let runs = 0;
  let wickets = 0;
  let legalBalls = 0;

  for (const b of balls) {
    runs += (b.runsBatter || 0) + (b.extras || 0);
    if (b.isWicket) wickets += 1;
    if (b.isLegal) legalBalls += 1;

    batterStats[b.batter] = batterStats[b.batter] || { runs: 0, balls: 0 };
    batterStats[b.batter].runs += b.runsBatter || 0;
    if (b.extraType !== "wide") batterStats[b.batter].balls += 1;

    bowlerStats[b.bowler] = bowlerStats[b.bowler] || {
      runsConceded: 0,
      wickets: 0,
      legalBalls: 0,
    };
    bowlerStats[b.bowler].runsConceded += (b.runsBatter || 0) + (b.extras || 0);
    if (b.isWicket) bowlerStats[b.bowler].wickets += 1;
    if (b.isLegal) bowlerStats[b.bowler].legalBalls += 1;
  }

  const facts = JSON.stringify({
    totalRuns: runs,
    wickets,
    overs: `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`,
    batters: batterStats,
    bowlers: bowlerStats,
    recentBalls: balls.slice(-10).map((b) => ({
      seq: b.seq,
      over: b.over + 1,
      batter: b.batter,
      bowler: b.bowler,
      runs: (b.runsBatter || 0) + (b.extras || 0),
      wicket: b.isWicket,
    })),
  });

  const answer = await generateText(
    "Answer ONLY from the provided match JSON. Never invent stats, players, or facts. If the data cannot answer the question, state clearly that the match data does not contain that information.",
    `Match data: ${facts}\nQuestion: ${question}`,
    `Current score is ${runs}/${wickets} in ${Math.floor(legalBalls / 6)}.${legalBalls % 6} overs. Other requested details are not available in the match data.`
  );

  return res.json({ answer });
}

module.exports = { askMatch };
