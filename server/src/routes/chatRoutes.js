const express = require("express");
const { postChat } = require("../controllers/chatController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
router.post("/:id/chat", authMiddleware, postChat);

module.exports = router;