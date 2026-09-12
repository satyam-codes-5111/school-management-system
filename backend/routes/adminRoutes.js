import express from "express";
import {
  getAllUsers,
  getTeachers,
  getStudents,
  createTeacher,
  createStudent,
  createUser,
  deleteTeacher,
  deleteStudent,
  getAssignmentData,
  assignTeacherToClass,
  removeTeacherFromClass,
  assignStudentToClass,
  removeStudentFromClass,
  assignTeacherSubjectClass,
  removeSubjectAssignment,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from "../controllers/adminController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

/* =========================================================
   ALL ROUTES BELOW REQUIRE ADMIN LOGIN
========================================================= */

router.use(protect);
router.use(adminOnly);

/* =========================================================
   ADMIN PROFILE
========================================================= */

router.get("/profile", getAdminProfile);

router.put("/profile", updateAdminProfile);

router.put("/profile/password", changeAdminPassword);

/* =========================================================
   ASSIGNMENT DATA
   IMPORTANT:
   These routes are before dynamic routes.
========================================================= */

router.get("/assignments/data", getAssignmentData);

/* =========================================================
   TEACHER → CLASS
========================================================= */

router.put("/assignments/teacher-class", assignTeacherToClass);

router.put("/assignments/teacher-class/remove", removeTeacherFromClass);

/* =========================================================
   STUDENT → CLASS
========================================================= */

router.put("/assignments/student-class", assignStudentToClass);

router.put("/assignments/student-class/remove", removeStudentFromClass);

/* =========================================================
   TEACHER → SUBJECT → CLASS
========================================================= */

router.put("/assignments/subject", assignTeacherSubjectClass);

router.put("/assignments/subject/remove", removeSubjectAssignment);

/* =========================================================
   USER MANAGEMENT
========================================================= */

router.get("/", getAllUsers);

router.get("/users", getAllUsers);

router.get("/teachers", getTeachers);

router.get("/students", getStudents);

router.post("/teachers", createTeacher);

router.post("/students", createStudent);

router.post("/create-user", createUser);

router.delete("/teachers/:id", deleteTeacher);

router.delete("/students/:id", deleteStudent);

export default router;
