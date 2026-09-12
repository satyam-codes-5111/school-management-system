import express from "express";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

import {
  getStudents,
  getStudent,
  updateStudent,
} from "../controllers/studentController.js";

const router = express.Router();

// ========================================
// ADMIN ONLY
// Get all students
// ========================================
router.get("/", protect, adminOnly, getStudents);

// ========================================
// ADMIN + STUDENT
//
// Admin   -> Any student
// Student -> Own profile only
// Teacher -> Blocked
// ========================================
router.get("/:id", protect, getStudent);

// ========================================
// ADMIN ONLY
// Update student
// ========================================
router.put("/:id", protect, adminOnly, updateStudent);

export default router;
