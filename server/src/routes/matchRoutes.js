const express = require("express");
const { listMatches, getBalls, simulateBall } = require("../controllers/matchController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();
router.get("/", listMatches);
router.get("/:id/balls", getBalls);
router.post("/:id/simulate", authMiddleware, adminMiddleware, simulateBall);

module.exports = router;