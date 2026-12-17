
import { Router } from "express";
import {
  getAdminDashboard,
  getAllUsers,
  updateUserRole,
  updateUserBlockStatus,
  deleteUser,
} from "../controllers/adminController";

import {
  authenticate,
  authorizeAdmin,
} from "../middleware/authMiddleware";

const router = Router();

// Admin dashboard
router.get(
  "/dashboard",
  authenticate,
  authorizeAdmin,
  getAdminDashboard
);

// Search and view users
router.get(
  "/users",
  authenticate,
  authorizeAdmin,
  getAllUsers
);

// Promote or demote users
router.patch(
  "/users/:userId/role",
  authenticate,
  authorizeAdmin,
  updateUserRole
);

// Block or unblock users
router.patch(
  "/users/:userId/block",
  authenticate,
  authorizeAdmin,
  updateUserBlockStatus
);

router.delete("/users/:userId", 
    authenticate, 
    authorizeAdmin, 
    deleteUser
);

export default router;
