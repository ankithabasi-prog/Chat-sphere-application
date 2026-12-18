
import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User";
import Conversation from "../models/Conversation";

let io: Server;

export const initializeSocket = (httpServer: HttpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const secret = process.env.JWT_SECRET;

      if (!token || !secret) {
        return next(new Error("Authentication required."));
      }

      const decoded = jwt.verify(token, secret) as { id: string };

      const user = await User.findById(decoded.id).select(
        "_id isBlocked"
      );

      if (!user || user.isBlocked) {
        return next(new Error("User not authorized."));
      }

      socket.data.userId = user._id.toString();

      next();
    } catch {
      next(new Error("Invalid or expired token."));
    }
  });

  io.on("connection", (socket) => {
    console.log("Authenticated socket connected:", socket.data.userId);

    socket.on("join_conversation", async (conversationId: string) => {
      try {
        if (
          typeof conversationId !== "string" ||
          !mongoose.Types.ObjectId.isValid(conversationId)
        ) {
          return;
        }

        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.data.userId,
          isGroup: false,
        });

        if (conversation) {
          socket.join(conversationId);
          socket.emit("joined_conversation", conversationId);
        }
      } catch (error) {
        console.error("Join conversation error:", error);
      }
    });

    socket.on("leave_conversation", (conversationId: string) => {
      if (typeof conversationId === "string") {
        socket.leave(conversationId);
      }
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.data.userId);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized.");
  }

  return io;
};
