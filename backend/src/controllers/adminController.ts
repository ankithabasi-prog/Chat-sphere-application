
import { Request, Response } from "express";
import User from "../models/User";
import type { AuthRequest } from "../middleware/authMiddleware";

// Admin dashboard statistics
export const getAdminDashboard = async (req: Request, res: Response) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAdmins = await User.countDocuments({ role: "admin" });
    const totalRegularUsers = await User.countDocuments({ role: "user" });

    const users = await User.find()
      .select("-password -resetPasswordToken -resetPasswordExpires")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Admin dashboard data retrieved successfully",
      statistics: { totalUsers, totalAdmins, totalRegularUsers },
      users,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return res.status(500).json({
      message: "Unable to retrieve admin dashboard data",
    });
  }
};

// Search and view registered users
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const search = String(req.query.search || "").trim();

    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const users = await User.find(filter)
      .select("-password -resetPasswordToken -resetPasswordExpires")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Users retrieved successfully",
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error);
    return res.status(500).json({
      message: "Unable to retrieve users",
    });
  }
};

// Promote or demote a user with last-admin protection
export const updateUserRole = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role. Choose user or admin.",
      });
    }

    if (req.user?.id === userId) {
      return res.status(400).json({
        message: "You cannot change your own role.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role === "admin" && role === "user") {
      const totalAdmins = await User.countDocuments({ role: "admin" });

      if (totalAdmins <= 1) {
        return res.status(400).json({
          message: "Cannot demote the last administrator.",
        });
      }
    }

    user.role = role;
    await user.save();

    return res.status(200).json({
      message: `User role updated to ${role} successfully`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    console.error("Update user role error:", error);
    return res.status(500).json({
      message: "Unable to update user role",
    });
  }
};

// Block or unblock a user
export const updateUserBlockStatus = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { userId } = req.params;
    const { isBlocked } = req.body;

    if (typeof isBlocked !== "boolean") {
      return res.status(400).json({
        message: "isBlocked must be true or false.",
      });
    }

    if (req.user?.id === userId) {
      return res.status(400).json({
        message: "You cannot block or unblock your own account.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    user.isBlocked = isBlocked;
    await user.save();

    return res.status(200).json({
      message: isBlocked
        ? "User blocked successfully."
        : "User unblocked successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    console.error("Update user block status error:", error);
    return res.status(500).json({
      message: "Unable to update user block status.",
    });
  }
};

// Delete a user account
export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    if (req.user?.id === userId) {
      return res.status(400).json({
        message: "You cannot delete your own admin account.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (user.role === "admin") {
      const totalAdmins = await User.countDocuments({ role: "admin" });

      if (totalAdmins <= 1) {
        return res.status(400).json({
          message: "Cannot delete the last administrator.",
        });
      }
    }

    await User.findByIdAndDelete(userId);

    return res.status(200).json({
      message: "User account deleted successfully.",
      deletedUserId: userId,
    });
  } catch (error) {
    console.error("Delete user error:", error);
    return res.status(500).json({
      message: "Unable to delete user account.",
    });
  }
};
