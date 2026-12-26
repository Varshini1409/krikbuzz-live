const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    matchId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    teamA: { type: String, required: true },
    teamB: { type: String, required: true },
    oversLimit: { type: Number, default: 20 },
    status: { type: String, enum: ["live", "completed"], default: "live" },
    currentInnings: { type: Number, default: 1 },
    completedOvers: { type: Number, default: 0 },
    lastSeq: { type: Number, default: 0 },
    simulatorEnabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Match", matchSchema);
