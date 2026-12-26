const express = require("express");
const { createPrediction, leaderboard } = require("../controllers/predictionController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
router.post("/:id/predictions", authMiddleware, createPrediction);
router.get("/:id/leaderboard", leaderboard);

module.exports = router;