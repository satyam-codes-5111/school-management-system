import express from "express";

import {
  loginUser,
  forgotPassword,
  verifyOTP,
  resetPassword,
} from "../controllers/authController.js";

const router = express.Router();

// =====================================================
// LOGIN
// =====================================================

router.post("/login", loginUser);

// =====================================================
// FORGOT PASSWORD
// =====================================================

router.post("/forgot-password", forgotPassword);

// =====================================================
// VERIFY OTP
// =====================================================

router.post("/verify-otp", verifyOTP);

// =====================================================
// RESET PASSWORD
// =====================================================

router.post("/reset-password", resetPassword);

export default router;
