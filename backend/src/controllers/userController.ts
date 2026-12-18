
import { Response } from "express";
import User from "../models/User";
import { AuthRequest } from "../middleware/authMiddleware";

export const searchUsers = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const query =
      typeof req.query.query === "string"
        ? req.query.query.trim()
        : "";

    const filter = query
      ? {
          _id: { $ne: req.user!.id },
          $or: [
            {
              name: {
                $regex: query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i",
              },
            },
            {
              email: {
                $regex: query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i",
              },
            },
          ],
        }
      : {
          _id: { $ne: req.user!.id },
        };

    const users = await User.find(filter)
      .select("name email profilePicture statusMessage isOnline")
      .sort({ name: 1 });

    return res.status(200).json({
      message: "Users fetched successfully",
      users,
    });
  } catch (error) {
    console.error("User search error:", error);

    return res.status(500).json({
      message: "Unable to fetch users. Please try again.",
    });
  }
};
