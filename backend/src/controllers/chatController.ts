
import { Response } from "express";
import mongoose from "mongoose";
import Conversation from "../models/Conversation";
import Message from "../models/Message";
import User from "../models/User";
import { AuthRequest } from "../middleware/authMiddleware";
import { getIO } from "../config/socket";

// Create or retrieve a private conversation
export const createConversation = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const currentUserId = req.user?.id;
    const { receiverId } = req.body;

    if (!currentUserId) {
      return res.status(401).json({ message: "Authentication required." });
    }

    if (
      typeof receiverId !== "string" ||
      !mongoose.Types.ObjectId.isValid(receiverId)
    ) {
      return res.status(400).json({ message: "Invalid receiver ID." });
    }

    if (currentUserId === receiverId) {
      return res.status(400).json({
        message: "You cannot chat with yourself.",
      });
    }

    const receiver = await User.findById(receiverId).select("_id isBlocked");

    if (!receiver || receiver.isBlocked) {
      return res.status(404).json({ message: "User not found." });
    }

    let conversation = await Conversation.findOne({
      isGroup: false,
      participants: {
        $all: [currentUserId, receiverId],
        $size: 2,
      },
    }).populate("participants", "name email profilePicture isOnline");

    if (!conversation) {
      const created = await Conversation.create({
        participants: [currentUserId, receiverId],
        isGroup: false,
      });

      conversation = await Conversation.findById(created._id)
        .populate("participants", "name email profilePicture isOnline");
    }

    return res.status(200).json({
      message: "Conversation ready.",
      conversation,
    });
  } catch (error) {
    console.error("Create conversation error:", error);
    return res.status(500).json({
      message: "Unable to create conversation.",
    });
  }
};

// Get all conversations
export const getConversations = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const conversations = await Conversation.find({
      participants: userId,
      isGroup: false,
    })
      .populate("participants", "name email profilePicture isOnline")
      .populate({
        path: "lastMessage",
        select: "content sender receiver createdAt isRead",
      })
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      message: "Conversations fetched successfully.",
      conversations,
    });
  } catch (error) {
    console.error("Get conversations error:", error);
    return res.status(500).json({
      message: "Unable to fetch conversations.",
    });
  }
};

// Get messages
export const getMessages = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const conversationId = req.params.conversationId;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required." });
    }

    if (
      typeof conversationId !== "string" ||
      !mongoose.Types.ObjectId.isValid(conversationId)
    ) {
      return res.status(400).json({ message: "Invalid conversation ID." });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId,
      isGroup: false,
    });

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found." });
    }

    const messages = await Message.find({
      conversation: new mongoose.Types.ObjectId(conversationId),
    })
      .populate("sender", "name profilePicture")
      .populate("receiver", "name profilePicture")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      message: "Messages fetched successfully.",
      messages,
    });
  } catch (error) {
    console.error("Get messages error:", error);
    return res.status(500).json({
      message: "Unable to fetch messages.",
    });
  }
};

// Send a message
export const sendMessage = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const senderId = req.user?.id;
    const conversationId = req.params.conversationId;
    const { content } = req.body;

    if (!senderId) {
      return res.status(401).json({ message: "Authentication required." });
    }

    if (
      typeof conversationId !== "string" ||
      !mongoose.Types.ObjectId.isValid(conversationId)
    ) {
      return res.status(400).json({ message: "Invalid conversation ID." });
    }

    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        message: "Message cannot be empty.",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: senderId,
      isGroup: false,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found.",
      });
    }

    const receiverId = conversation.participants.find(
      (participant) => participant.toString() !== senderId
    );

    if (!receiverId) {
      return res.status(400).json({
        message: "Receiver not found.",
      });
    }

    const receiver = await User.findById(receiverId).select("_id isBlocked");

    if (!receiver || receiver.isBlocked) {
      return res.status(403).json({
        message: "This user is unavailable.",
      });
    }

    const message = await Message.create({
      conversation: new mongoose.Types.ObjectId(conversationId),
      sender: new mongoose.Types.ObjectId(senderId),
      receiver: receiverId,
      content: content.trim(),
    });

    conversation.lastMessage = message._id as mongoose.Types.ObjectId;
    await conversation.save();

    const populatedMessage = await Message.findById(message._id)
      .populate("sender", "name profilePicture")
      .populate("receiver", "name profilePicture");
    // Send the saved message to users in this conversation
if (populatedMessage) {
  getIO()
    .to(conversationId)
    .emit("receive_message", populatedMessage);
}
    return res.status(201).json({
      message: "Message sent successfully.",
      newMessage: populatedMessage,
    });
  } catch (error) {
    console.error("Send message error:", error);
    return res.status(500).json({
      message: "Unable to send message.",
    });
  }
};
