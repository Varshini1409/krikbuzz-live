const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const http = require("node:http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");
const { initRedis, attachWsServer } = require("./websocket/wsServer");
const { configureSimulatorHooks, startDemoSimulator } = require("./simulator/ballSimulator");
const { generateBallCommentaryAsync } = require("./services/commentaryService");
const { scoreCompletedOver } = require("./services/predictionService");

const authRoutes = require("./routes/authRoutes");
const matchRoutes = require("./routes/matchRoutes");
const predictionRoutes = require("./routes/predictionRoutes");
const chatRoutes = require("./routes/chatRoutes");
const askRoutes = require("./routes/askRoutes");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || true,
    credentials: true,
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/matches", predictionRoutes);
app.use("/api/matches", chatRoutes);
app.use("/api/matches", askRoutes);

app.use((err, _req, res, _next) => {
  console.error("[err]", err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const startServer = async () => {
  try {
    await connectDB();
    await initRedis(process.env.REDIS_URL);
    attachWsServer(server);

    configureSimulatorHooks({
      onBallCreated: generateBallCommentaryAsync,
      onOverCompleted: scoreCompletedOver,
    });

    server.listen(PORT, () => {
      console.log(`Krikbuzz backend running on port ${PORT}`);
      const intervalMs = Number.parseInt(process.env.SIMULATOR_INTERVAL_MS || "2800", 10);
      startDemoSimulator(intervalMs);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();