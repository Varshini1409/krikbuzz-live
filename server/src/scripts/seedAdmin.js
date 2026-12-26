const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const Match = require("../models/Match");

async function run() {
  await connectDB();

  const email = (process.env.ADMIN_EMAIL || "admin@krikbuzz.live").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const passwordHash = await bcrypt.hash(password, 10);

  await User.findOneAndUpdate(
    { email },
    { $setOnInsert: { email, name: "Match Admin", role: "admin", passwordHash } },
    { upsert: true, new: true }
  );

  await Match.findOneAndUpdate(
    { matchId: "demo" },
    {
      $setOnInsert: {
        matchId: "demo",
        title: "IND vs AUS — Live Demo",
        teamA: "India",
        teamB: "Australia",
        oversLimit: 20,
        status: "live",
        currentInnings: 1,
        completedOvers: 0,
        lastSeq: 0,
        simulatorEnabled: true,
      },
    },
    { upsert: true, new: true }
  );

  console.log("[seed] Admin user and demo match are ready");
  process.exit(0);
}

run().catch((err) => {
  console.error("[seed] Failed:", err.message);
  process.exit(1);
});
