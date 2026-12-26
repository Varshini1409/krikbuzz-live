const Ball = require("../models/Ball");
const { generateText } = require("./aiService");
const { broadcastToMatch } = require("../websocket/wsServer");

function generateBallCommentaryAsync(ballDoc) {
  setImmediate(async () => {
    const totalRuns = (ballDoc.runsBatter || 0) + (ballDoc.extras || 0);
    const fallback = ballDoc.isWicket
      ? `WICKET! ${ballDoc.bowler} dismisses ${ballDoc.batter} (${ballDoc.wicketType || "out"}).`
      : `${ballDoc.bowler} to ${ballDoc.batter}: ${totalRuns} run(s) (${ballDoc.extraType}).`;

    const facts = JSON.stringify({
      innings: ballDoc.innings,
      over: ballDoc.over + 1,
      ballInOver: ballDoc.ballInOver,
      batter: ballDoc.batter,
      bowler: ballDoc.bowler,
      runsBatter: ballDoc.runsBatter,
      extras: ballDoc.extras,
      extraType: ballDoc.extraType,
      isWicket: ballDoc.isWicket,
      wicketType: ballDoc.wicketType,
    });

    const commentary = await generateText(
      "Write ONE concise cricket commentary line using ONLY the provided JSON facts. Never invent names, scores, or shots.",
      facts,
      fallback
    );

    await Ball.updateOne({ _id: ballDoc._id }, { $set: { commentary } });
    broadcastToMatch(ballDoc.matchId, {
      type: "commentary",
      seq: ballDoc.seq,
      commentary,
    });
  });
}

module.exports = {
  generateBallCommentaryAsync,
};
