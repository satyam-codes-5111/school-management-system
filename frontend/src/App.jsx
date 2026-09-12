import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./components/LoginPage";
import ForgotPassword from "./components/ForgotPassword";
import VerifyOTP from "./components/VerifyOTP";
import ResetPassword from "./components/ResetPassword";

// =====================================================
// AUTH / PROTECTION
// =====================================================

import ProtectedRoute from "./components/ProtectedRoute";

// =====================================================
// ADMIN LAYOUT
// =====================================================

import AdminLayout from "./components/AdminLayout";

// =====================================================
// ADMIN DASHBOARD
// =====================================================

import DashboardAdmin from "./Adminpages/DashboardAdmin";
import AdminProfile from "./Adminpages/AdminProfile";

// =====================================================
// ADMIN - STUDENTS
// =====================================================

import StudentList from "./Adminpages/students/StudentList";
import AddStudent from "./Adminpages/students/AddStudent";
import EditStudent from "./Adminpages/students/EditStudent";

// =====================================================
// ADMIN - TEACHERS
// =====================================================

import TeacherList from "./Adminpages/teachers/TeacherList";
import AddTeacher from "./Adminpages/teachers/AddTeacher";
import EditTeacher from "./Adminpages/teachers/EditTeacher";

// =====================================================
// ADMIN - CLASSES
// =====================================================

import ClassList from "./Adminpages/classes/ClassList";
import AddClass from "./Adminpages/classes/AddClass";
import EditClass from "./Adminpages/classes/EditClass";

// =====================================================
// ADMIN - SUBJECTS
// =====================================================

import SubjectList from "./Adminpages/subjects/SubjectList";
import AddSubject from "./Adminpages/subjects/AddSubject";
import EditSubject from "./Adminpages/subjects/EditSubject";

// =====================================================
// ADMIN - FEES
// =====================================================

import FeeList from "./Adminpages/fees/FeeList";
import AddPayment from "./Adminpages/fees/AddPayment";

// =====================================================
// ADMIN - ATTENDANCE
// =====================================================

import Attendance from "./Adminpages/attendance/Attendance";
//======================================================
// ADMIN - ASSIGNMENT
//======================================================

import Assignment from "./Adminpages/assignments/Assignments";

// =====================================================
// TEACHER
// =====================================================

import TeacherLayout from "./components/TeacherLayout";
import TeacherDashboard from "./teacherPages/TeacherDashboard";
import TeacherProfile from "./teacherPages/TeacherProfile";
import MyStudents from "./teacherPages/MyStudents";
import MyClasses from "./teacherPages/MyClasses";
import MySubjects from "./teacherPages/MySubjects";
import TakeAttendance from "./teacherPages/TakeAttendance";
import AttendanceHistory from "./teacherPages/AttendanceHistory";
import EnterMarks from "./teacherPages/EnterMarks";
import MarksHistory from "./teacherPages/MarksHistory";

// =====================================================
// STUDENT
// =====================================================

import StudentLayout from "./studentPages/StudentLayout";
import OurDashboard from "./studentPages/OurDashboard";
import OurProfile from "./studentPages/OurProfile";
import OurSubjects from "./studentPages/OurSubjects";
import OurAttendance from "./studentPages/OurAttendance";
import OurFees from "./studentPages/OurFees";

// =====================================================
// APP
// =====================================================

function App() {
  return (
    <Routes>
      {/* =================================================
          LOGIN
      ================================================= */}

      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-otp" element={<VerifyOTP />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* =================================================
          ADMIN ROUTES
      ================================================= */}

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        {/* Dashboard */}
        <Route index element={<DashboardAdmin />} />
        <Route path="profile" element={<AdminProfile />} />

        {/* STUDENTS */}
        <Route path="students" element={<StudentList />} />
        <Route path="students/add" element={<AddStudent />} />
        <Route path="students/edit/:id" element={<EditStudent />} />

        {/* TEACHERS */}
        <Route path="teachers" element={<TeacherList />} />
        <Route path="teachers/add" element={<AddTeacher />} />
        <Route path="teachers/edit/:id" element={<EditTeacher />} />

        {/* CLASSES */}
        <Route path="classes" element={<ClassList />} />
        <Route path="classes/add" element={<AddClass />} />
        <Route path="classes/edit/:id" element={<EditClass />} />

        {/* SUBJECTS */}
        <Route path="subjects" element={<SubjectList />} />
        <Route path="subjects/add" element={<AddSubject />} />
        <Route path="subjects/edit/:id" element={<EditSubject />} />

        {/* FEES */}
        <Route path="fees" element={<FeeList />} />
        <Route path="fees/add" element={<AddPayment />} />

        {/* ATTENDANCE */}
        <Route path="attendance" element={<Attendance />} />

        {/* ASSIGNMENT */}
        <Route path="assignments" element={<Assignment />} />
      </Route>

      {/* =================================================
          TEACHER ROUTES
      ================================================= */}

      <Route
        path="/teacher"
        element={
          <ProtectedRoute allowedRoles={["Teacher"]}>
            <TeacherLayout />
          </ProtectedRoute>
        }
      >
        {/* Dashboard */}

        <Route index element={<TeacherDashboard />} />

        {/* Profile */}

        <Route path="profile" element={<TeacherProfile />} />

        {/* Students */}

        <Route path="students" element={<MyStudents />} />
        <Route path="classes" element={<MyClasses />} />
        <Route path="subjects" element={<MySubjects />} />
        <Route path="attendance" element={<TakeAttendance />} />
        <Route path="attendance-history" element={<AttendanceHistory />} />
        <Route path="enter-marks" element={<EnterMarks />} />
        <Route path="marks-history" element={<MarksHistory />} />
      </Route>

      {/* =================================================
          STUDENT ROUTES
      ================================================= */}

      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={["Student"]}>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        {/* Dashboard */}
        <Route index element={<OurDashboard />} />
        {/* Profile */}
        <Route path="profile" element={<OurProfile />} />
        {/* Subjects */}
        <Route path="subjects" element={<OurSubjects />} />
        {/* Attendance */}
        <Route path="attendance" element={<OurAttendance />} />
        {/* Fees */}
        <Route path="fees" element={<OurFees />} />
      </Route>

      {/* =================================================
          DEFAULT ROUTE
      ================================================= */}

      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* =================================================
          404 / UNKNOWN ROUTE
      ================================================= */}

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
