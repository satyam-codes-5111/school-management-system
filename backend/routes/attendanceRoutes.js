import express from "express";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

import {
  getAttendance,
  getAttendanceByStudent,
  createAttendance,
  updateAttendance,
  deleteAttendance,
} from "../controllers/attendanceController.js";

const router = express.Router();

// ========================================
// GET ALL ATTENDANCE
// ADMIN ONLY
// ========================================
router.get("/", protect, adminOnly, getAttendance);

// ========================================
// GET ATTENDANCE BY STUDENT
//
// Admin   -> Any student
// Student -> Own attendance only
// Teacher -> Blocked
// ========================================
router.get("/student/:studentId", protect, getAttendanceByStudent);

// ========================================
// CREATE ATTENDANCE
// ADMIN ONLY
// ========================================
router.post("/", protect, adminOnly, createAttendance);

// ========================================
// UPDATE ATTENDANCE
// ADMIN ONLY
// ========================================
router.put("/:id", protect, adminOnly, updateAttendance);

// ========================================
// DELETE ATTENDANCE
// ADMIN ONLY
// ========================================
router.delete("/:id", protect, adminOnly, deleteAttendance);

export default router;
