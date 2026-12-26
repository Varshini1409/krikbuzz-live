const { generateJSON } = require("./aiService");

const BLOCKLIST = /\b(idiot|stupid|kill yourself|trash|scam|moron)\b/i;

async function moderateChatText(text) {
  const heuristicBlocked = BLOCKLIST.test(text);
  const result = await generateJSON(
    'You are a chat moderator. Return JSON {"allowed": boolean, "reason": string}. Block hate speech, severe abuse, threats, or slurs.',
    `Message: ${JSON.stringify(text)}`,
    {
      allowed: !heuristicBlocked,
      reason: heuristicBlocked ? "Abusive language detected" : "ok",
    }
  );

  return {
    allowed: Boolean(result && result.allowed) && !heuristicBlocked,
    reason: (result && result.reason) || "Message rejected by moderation",
  };
}

module.exports = {
  moderateChatText,
};
