
import { Router } from "express";
import {
  registerStore,
  login,
} from "../controllers/authController.js";
import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = Router();

// Store user registration
router.post("/register", registerStore);

// Login for Admin and Store users
router.post("/login", login);

// Get currently authenticated user
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

// Admin-only test route
router.get("/admin-test", protect, authorize("admin"), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin access granted",
  });
});

// Store-only test route
router.get("/store-test", protect, authorize("store"), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Store access granted",
  });
});

export default router;
