
import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/User";
import type { AuthRequest } from "../middleware/authMiddleware";
import cloudinary from "../config/cloudinary";
import {
  sendEmailChangeVerification,
} from "../config/mailer";

// Get logged-in user's profile
export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id).select(
      "-password -resetPasswordToken -resetPasswordExpires -emailChangeToken"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({
      message: "Profile retrieved successfully.",
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({
      message: "Unable to retrieve profile.",
    });
  }
};

// Update logged-in user's name
export const updateProfile = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Please provide a valid name.",
      });
    }

    const user = await User.findById(req.user?.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    user.name = name.trim();
    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({
      message: "Unable to update profile.",
    });
  }
};

// Change logged-in user's password
export const changePassword = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password and new password are required.",
      });
    }

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid password format.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters.",
      });
    }

    const user = await User.findById(req.user?.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(400).json({
        message: "Current password is incorrect.",
      });
    }

    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (isSamePassword) {
      return res.status(400).json({
        message: "New password must be different from current password.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    return res.status(200).json({
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Change password error:", error);
    return res.status(500).json({
      message: "Unable to change password.",
    });
  }
};

// Request email change
export const requestEmailChange = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    const newEmail = email.toLowerCase().trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(newEmail)) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    const user = await User.findById(req.user?.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (newEmail === user.email) {
      return res.status(400).json({
        message: "This is already your current email address.",
      });
    }

    const existingUser = await User.findOne({ email: newEmail });

    if (existingUser) {
      return res.status(409).json({
        message: "This email address is already registered.",
      });
    }

    const verificationToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    user.pendingEmail = newEmail;
    user.emailChangeToken = hashedToken;
    user.emailChangeExpires = new Date(Date.now() + 15 * 60 * 1000);

    await user.save();

    const frontendUrl =
      process.env.FRONTEND_URL || "http://localhost:5173";

    const verificationLink =
      `${frontendUrl}/verify-email-change?token=${verificationToken}`;

    try {
      await sendEmailChangeVerification(newEmail, verificationLink);
    } catch (emailError) {
      user.pendingEmail = undefined;
      user.emailChangeToken = undefined;
      user.emailChangeExpires = undefined;
      await user.save();
      throw emailError;
    }

    return res.status(200).json({
      message: "Verification link sent to your new email address.",
    });
  } catch (error) {
    console.error("Request email change error:", error);
    return res.status(500).json({
      message: "Unable to send verification email. Please try again.",
    });
  }
};

// Verify and update email address
export const verifyEmailChange = async (
  req: Request,
  res: Response
) => {
  try {
    const { token } = req.body;

    if (typeof token !== "string" || !token) {
      return res.status(400).json({
        message: "Verification token is required.",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      emailChangeToken: hashedToken,
      emailChangeExpires: { $gt: new Date() },
    });

    if (!user || !user.pendingEmail) {
      return res.status(400).json({
        message: "Verification link is invalid or expired.",
      });
    }

    const existingUser = await User.findOne({
      email: user.pendingEmail,
      _id: { $ne: user._id },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "This email address is already registered.",
      });
    }

    user.email = user.pendingEmail;
    user.pendingEmail = undefined;
    user.emailChangeToken = undefined;
    user.emailChangeExpires = undefined;

    await user.save();

    return res.status(200).json({
      message: "Email address updated successfully.",
      email: user.email,
    });
  } catch (error) {
    console.error("Verify email change error:", error);
    return res.status(500).json({
      message: "Unable to verify email address.",
    });
  }
};

// Upload profile picture to Cloudinary
export const uploadProfilePicture = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select an image.",
      });
    }

    const user = await User.findById(req.user?.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const imageUrl = await new Promise<string>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "chatsphere/profile-pictures",
          resource_type: "image",
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error("Image upload failed."));
          } else {
            resolve(result.secure_url);
          }
        }
      );

      stream.end(req.file!.buffer);
    });

    user.profilePicture = imageUrl;
    await user.save();

    return res.status(200).json({
      message: "Profile picture uploaded successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    console.error("Profile picture upload error:", error);
    return res.status(500).json({
      message: "Unable to upload profile picture.",
    });
  }
};


// Update logged-in user's status message
export const updateStatusMessage = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { statusMessage } = req.body;

    if (typeof statusMessage !== "string") {
      return res.status(400).json({
        message: "Status message must be a valid string.",
      });
    }

    if (statusMessage.length > 150) {
      return res.status(400).json({
        message: "Status message cannot exceed 150 characters.",
      });
    }

    const user = await User.findById(req.user?.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    user.statusMessage = statusMessage.trim();
    await user.save();

    return res.status(200).json({
      message: "Status message updated successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture,
        statusMessage: user.statusMessage,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Update status message error:", error);
    return res.status(500).json({
      message: "Unable to update status message.",
    });
  }
};

