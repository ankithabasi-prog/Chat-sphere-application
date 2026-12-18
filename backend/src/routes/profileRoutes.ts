
import { Router } from "express";
import {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  changePassword,
  requestEmailChange,
  verifyEmailChange,
  updateStatusMessage,
} from "../controllers/profileController";

import { authenticate } from "../middleware/authMiddleware";
import upload from "../middleware/uploadMiddleware";

const router = Router();

router.get("/", authenticate, getProfile);

router.patch("/", authenticate, updateProfile);

router.patch("/status", authenticate, updateStatusMessage);

router.patch("/change-password", authenticate, changePassword);

router.post(
  "/upload-picture",
  authenticate,
  upload.single("profilePicture"),
  uploadProfilePicture
);

router.post("/request-email-change", authenticate, requestEmailChange);

router.post("/verify-email-change", verifyEmailChange);

export default router;
