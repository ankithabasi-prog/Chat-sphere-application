
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db";
import authRoutes from "./routes/authRoutes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Request debugging middleware
app.use((req, res, next) => {
  console.log("INCOMING REQUEST:", req.method, req.url);
  next();
});

// Authentication routes
app.use("/api/auth", authRoutes);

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

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`ChatSphere server running on port ${PORT}`);
  });
};

startServer();
