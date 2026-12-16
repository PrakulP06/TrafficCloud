import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import http from "http";
import { pathToFileURL } from "url";
import { Server } from "socket.io";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./routes/authRoutes.js";
import trafficRoutes from "./routes/trafficRoutes.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

/* =========================
   CORS CONFIGURATION
========================= */

const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

/* =========================
   SOCKET.IO
========================= */

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
});

/* =========================
   MIDDLEWARE
========================= */

app.use(express.json());
app.use(helmet());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

/* =========================
   ROUTES
========================= */

app.use("/api/auth", authRoutes);
app.use("/api/traffic", trafficRoutes);
app.use("/api/users", userRoutes);

app.get("/health", (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;
  res.status(databaseReady ? 200 : 503).json({
    success: databaseReady,
    database: databaseReady ? "connected" : "unavailable",
  });
});

/* =========================
   HOME ROUTE
========================= */

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TrafficCloud Backend Running 🚦",
  });
});

/* =========================
   DATABASE
========================= */

/* =========================
   SOCKET EVENTS
========================= */

app.set("io", io);

io.on("connection", (socket) => {
  console.log(`🟢 Client Connected: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`🔴 Client Disconnected: ${socket.id}`);
  });
});

/* =========================
   SERVER
========================= */

const PORT = process.env.PORT || 5000;

export const startServer = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ MongoDB Connected");

  return server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

export { app, server, io };

const isDirectRun = process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url;

if (isDirectRun) {
  startServer().catch((error) => {
    console.error("❌ Server startup failed:", error.message);
    process.exit(1);
  });
}