const mongoose = require("mongoose");

const ballSchema = new mongoose.Schema(
  {
    matchId: { type: String, required: true, index: true },
    seq: { type: Number, required: true },
    innings: { type: Number, required: true },
    over: { type: Number, required: true }, // 0-indexed over number
    ballInOver: { type: Number, required: true },
    batter: { type: String, required: true },
    bowler: { type: String, required: true },
    runsBatter: { type: Number, default: 0 },
    extras: { type: Number, default: 0 },
    extraType: {
      type: String,
      enum: ["none", "wide", "noball", "bye", "legbye"],
      default: "none",
    },
    isLegal: { type: Boolean, default: true },
    isWicket: { type: Boolean, default: false },
    wicketType: { type: String, default: null },
    commentary: { type: String, default: "" },
  },
  { timestamps: true }
);

ballSchema.index({ matchId: 1, seq: 1 }, { unique: true });

module.exports = mongoose.model("Ball", ballSchema);