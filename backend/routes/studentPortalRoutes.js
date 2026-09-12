import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  getStudentDashboard,
  getStudentProfile,
  getStudentSubjects,
  getStudentAttendance,
  getStudentFees,
} from "../controllers/studentPortalController.js";

const router = express.Router();

// =====================================================
// STUDENT DASHBOARD
// GET /api/student/dashboard
// =====================================================

router.get("/dashboard", protect, getStudentDashboard);

// =====================================================
// STUDENT PROFILE
// GET /api/student/profile
// =====================================================

router.get("/profile", protect, getStudentProfile);

// =====================================================
// STUDENT SUBJECTS
// GET /api/student/subjects
// =====================================================

router.get("/subjects", protect, getStudentSubjects);

// =====================================================
// STUDENT ATTENDANCE
// GET /api/student/attendance
// =====================================================

router.get("/attendance", protect, getStudentAttendance);

// =====================================================
// STUDENT FEES
// GET /api/student/fees
// =====================================================

router.get("/fees", protect, getStudentFees);

export default router;
