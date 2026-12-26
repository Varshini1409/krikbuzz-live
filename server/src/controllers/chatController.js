const Chat = require("../models/Chat");
const { checkChatRateLimit, broadcastToMatch } = require("../websocket/wsServer");
const { moderateChatText } = require("../services/moderationService");

async function postChat(req, res) {
  const text = String((req.body && req.body.text) || "").trim();
  if (!text) {
    return res.status(400).json({ error: "text is required" });
  }

  const allowedByRate = await checkChatRateLimit(req.user.id, 5, 10);
  if (!allowedByRate) {
    return res.status(429).json({ error: "Rate limit exceeded: max 5 messages per 10s" });
  }

  const mod = await moderateChatText(text);
  if (!mod.allowed) {
    return res.status(422).json({
      error: "Message blocked by AI moderation",
      reason: mod.reason,
    });
  }

  const message = await Chat.create({
    matchId: req.params.id,
    userId: req.user.id,
    userName: req.user.name,
    text,
  });

  broadcastToMatch(req.params.id, { type: "chat", message });
  return res.status(201).json({ message });
}
async function getChatMessages(req, res) {
  const messages = await Chat.find({ matchId: req.params.id })
    .sort({ createdAt: 1 })
    .limit(100)
    .lean();
  return res.json({ messages });
}

module.exports = { postChat, getChatMessages };

