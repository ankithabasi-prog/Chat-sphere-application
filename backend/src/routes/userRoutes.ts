
import express from "express";
import { searchUsers } from "../controllers/userController";
import { authenticate } from "../middleware/authMiddleware";

const router = express.Router();

// Search registered users
router.get("/search", authenticate, searchUsers);

export default router;
