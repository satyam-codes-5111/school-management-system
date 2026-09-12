import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";

import User from "../models/User.js";
import PasswordReset from "../models/PasswordReset.js";

// =====================================================
// HELPER: Generate JWT
// =====================================================

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );
};

// =====================================================
// HELPER: Generate 6 Digit OTP
// =====================================================

const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// =====================================================
// HELPER: Send OTP
// CONSOLE MODE / EMAIL MODE
// =====================================================

const sendOTP = async ({ email, name, otp }) => {
  const mode = process.env.OTP_MODE || "console";

  // ---------------------------------------------------
  // DEVELOPMENT MODE
  // ---------------------------------------------------

  if (mode === "console") {
    console.log("");
    console.log("========================================");
    console.log("       PASSWORD RESET OTP");
    console.log("========================================");
    console.log(`User  : ${name}`);
    console.log(`Email : ${email}`);
    console.log(`OTP   : ${otp}`);
    console.log("Expires: 10 minutes");
    console.log("========================================");
    console.log("");

    return;
  }

  // ---------------------------------------------------
  // EMAIL MODE
  // ---------------------------------------------------

  if (mode === "email") {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new Error(
        "EMAIL_USER and EMAIL_PASS are required when OTP_MODE=email",
      );
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"School Management System" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Password Reset OTP - School Management System",
      text: `
Hello ${name},

Your password reset OTP is:

${otp}

This OTP is valid for 10 minutes.

If you did not request a password reset, please ignore this email.

Regards,
School Management System
      `,
      html: `
        <div style="
          font-family: Arial, sans-serif;
          max-width: 500px;
          margin: auto;
          padding: 25px;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
        ">
          <h2 style="color:#2563eb;">
            School Management System
          </h2>

          <p>Hello <strong>${name}</strong>,</p>

          <p>
            We received a request to reset your password.
          </p>

          <p>Your OTP is:</p>

          <div style="
            font-size: 32px;
            font-weight: bold;
            letter-spacing: 8px;
            background: #f1f5f9;
            padding: 15px;
            text-align: center;
            border-radius: 8px;
          ">
            ${otp}
          </div>

          <p>
            This OTP is valid for <strong>10 minutes</strong>.
          </p>

          <p style="color:#64748b;">
            If you did not request a password reset,
            please ignore this email.
          </p>

          <hr />

          <p style="color:#64748b;font-size:13px;">
            School Management System
          </p>
        </div>
      `,
    });

    return;
  }

  throw new Error("Invalid OTP_MODE. Use 'console' or 'email'.");
};

// =====================================================
// LOGIN
// POST /api/auth/login
// =====================================================

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Contact Admin.",
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        classId: user.classId,
        className: user.className,
        rollNumber: user.rollNumber,
        subject: user.subject,
        qualification: user.qualification,
        joiningDate: user.joiningDate,
        employeeId: user.employeeId,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login.",
      error: error.message,
    });
  }
};

// =====================================================
// FORGOT PASSWORD
// POST /api/auth/forgot-password
// =====================================================

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    // Do not reveal whether email exists in production.
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If an account exists with this email, an OTP has been sent.",
      });
    }

    // Remove old reset requests
    await PasswordReset.deleteMany({
      email: normalizedEmail,
    });

    // Generate OTP
    const otp = generateOTP();

    // Hash OTP before saving
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await PasswordReset.create({
      email: normalizedEmail,
      otpHash,
      expiresAt,
      verified: false,
      attempts: 0,
    });

    // Send OTP
    await sendOTP({
      email: normalizedEmail,
      name: user.name,
      otp,
    });

    return res.status(200).json({
      success: true,
      message: "If an account exists with this email, an OTP has been sent.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request.",
      error: error.message,
    });
  }
};

// =====================================================
// VERIFY OTP
// POST /api/auth/verify-otp
// =====================================================

export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const resetRequest = await PasswordReset.findOne({
      email: normalizedEmail,
    }).sort({ createdAt: -1 });

    if (!resetRequest) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please request a new OTP.",
      });
    }

    // Check expiry
    if (resetRequest.expiresAt < new Date()) {
      await PasswordReset.deleteOne({
        _id: resetRequest._id,
      });

      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    // Already verified
    if (resetRequest.verified) {
      return res.status(400).json({
        success: false,
        message: "OTP has already been verified.",
      });
    }

    // Maximum attempts
    if (resetRequest.attempts >= 5) {
      await PasswordReset.deleteOne({
        _id: resetRequest._id,
      });

      return res.status(429).json({
        success: false,
        message: "Too many incorrect attempts. Please request a new OTP.",
      });
    }

    const otpHash = crypto
      .createHash("sha256")
      .update(otp.toString())
      .digest("hex");

    if (otpHash !== resetRequest.otpHash) {
      resetRequest.attempts += 1;
      await resetRequest.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
        attemptsRemaining: 5 - resetRequest.attempts,
      });
    }

    resetRequest.verified = true;
    await resetRequest.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully.",
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while verifying OTP.",
      error: error.message,
    });
  }
};

// =====================================================
// RESET PASSWORD
// POST /api/auth/reset-password
// =====================================================

export const resetPassword = async (req, res) => {
  try {
    const { email, password, confirmPassword } = req.body;

    if (!email || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, password and confirm password are required.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const resetRequest = await PasswordReset.findOne({
      email: normalizedEmail,
      verified: true,
    }).sort({ createdAt: -1 });

    if (!resetRequest) {
      return res.status(400).json({
        success: false,
        message: "OTP verification required before resetting password.",
      });
    }

    if (resetRequest.expiresAt < new Date()) {
      await PasswordReset.deleteOne({
        _id: resetRequest._id,
      });

      return res.status(400).json({
        success: false,
        message: "Password reset session expired. Please start again.",
      });
    }

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;

    await user.save();

    // Delete reset request after successful reset
    await PasswordReset.deleteOne({
      _id: resetRequest._id,
    });

    return res.status(200).json({
      success: true,
      message:
        "Password reset successful. You can now login with your new password.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while resetting password.",
      error: error.message,
    });
  }
};
