const express = require("express");
const { postChat, getChatMessages } = require("../controllers/chatController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
router.get("/:id/chat", getChatMessages);
router.post("/:id/chat", authMiddleware, postChat);

module.exports = router;