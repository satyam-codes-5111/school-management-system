import express from "express";

import {
  getTeachers,
  getTeacher,
  updateTeacher,
  getMyProfile,
  updateMyProfile,
  getMyClasses,
  getMyStudents,
  getMySubjects,
} from "../controllers/teacherController.js";

import { getTeacherDashboard } from "../controllers/teacherDashboardController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";
import teacherOnly from "../middleware/teacherMiddleware.js";

const router = express.Router();

// =====================================================
// TEACHER DASHBOARD
// =====================================================

router.get("/dashboard", protect, teacherOnly, getTeacherDashboard);

// =====================================================
// TEACHER PROFILE
// =====================================================

router.get("/profile/me", protect, teacherOnly, getMyProfile);

router.put("/profile/me", protect, teacherOnly, updateMyProfile);

// =====================================================
// TEACHER - MY CLASSES
// =====================================================

router.get("/my-classes", protect, teacherOnly, getMyClasses);

// =====================================================
// TEACHER - MY STUDENTS
// =====================================================

router.get("/my-students", protect, teacherOnly, getMyStudents);

// =====================================================
// TEACHER - MY SUBJECTS
// =====================================================

router.get("/my-subjects", protect, teacherOnly, getMySubjects);

// =====================================================
// ADMIN - TEACHER MANAGEMENT
// =====================================================

router.get("/", protect, adminOnly, getTeachers);

router.get("/:id", protect, adminOnly, getTeacher);

router.put("/:id", protect, adminOnly, updateTeacher);

export default router;
