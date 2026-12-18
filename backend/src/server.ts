
import express from "express";
import cors from "cors";
import dotenv from "dotenv/config";
import http from "http";

import connectDB from "./config/db";
import { initializeSocket } from "./config/socket";

import authRoutes from "./routes/authRoutes";
import adminRoutes from "./routes/adminRoutes";
import profileRoutes from "./routes/profileRoutes";
import userRoutes from "./routes/userRoutes";
import chatRoutes from "./routes/chatRoutes";

const app = express();
const httpServer = http.createServer(app);

const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    credentials: true,
  })
);

app.use(express.json());

// Existing routes
app.use("/api/profile", profileRoutes);

app.use((req, res, next) => {
  console.log("INCOMING REQUEST:", req.method, req.url);
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chat", chatRoutes);

// Health check
app.get("/", (_req, res) => {
  res.json({
    message: "ChatSphere Backend is running successfully!",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "OK",
    message: "ChatSphere API is healthy",
  });
});

// Start server
const startServer = async () => {
  await connectDB();

  initializeSocket(httpServer);

  httpServer.listen(PORT, () => {
    console.log(`ChatSphere server running on port ${PORT}`);
  });
};

startServer();
