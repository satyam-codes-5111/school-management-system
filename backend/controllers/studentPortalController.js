import mongoose from "mongoose";

import User from "../models/User.js";
import Subject from "../models/Subject.js";
import Attendance from "../models/Attendance.js";
import Fee from "../models/Fee.js";

// =====================================================
// HELPER
// =====================================================

const checkStudent = (req, res) => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required.",
    });

    return false;
  }

  if (req.user.role !== "Student") {
    res.status(403).json({
      success: false,
      message: "Student access only.",
    });

    return false;
  }

  return true;
};

// =====================================================
// STUDENT DASHBOARD
// GET /api/student/dashboard
// =====================================================

export const getStudentDashboard = async (req, res) => {
  try {
    if (!checkStudent(req, res)) return;

    const studentId = req.user._id;

    // -----------------------------------------------
    // STUDENT
    // -----------------------------------------------

    const student = await User.findOne({
      _id: studentId,
      role: "Student",
    }).select("-password");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found.",
      });
    }

    // -----------------------------------------------
    // SUBJECTS
    // -----------------------------------------------

    let subjectQuery = {};

    if (student.classId) {
      subjectQuery = {
        classId: student.classId,
      };
    } else if (student.className) {
      subjectQuery = {
        className: student.className,
      };
    }

    const subjects = await Subject.find(subjectQuery)
      .populate("teacher", "name email subject")
      .sort({ name: 1 });

    // -----------------------------------------------
    // ATTENDANCE
    // -----------------------------------------------

    const attendance = await Attendance.find({
      student: studentId,
    }).sort({
      date: -1,
    });

    const totalAttendance = attendance.length;

    const presentAttendance = attendance.filter(
      (item) => item.status === "Present",
    ).length;

    const lateAttendance = attendance.filter(
      (item) => item.status === "Late",
    ).length;

    const absentAttendance = attendance.filter(
      (item) => item.status === "Absent",
    ).length;

    const attendancePercentage =
      totalAttendance > 0
        ? Number(
            (
              ((presentAttendance + lateAttendance) / totalAttendance) *
              100
            ).toFixed(2),
          )
        : 0;

    // -----------------------------------------------
    // FEES
    // -----------------------------------------------

    const fees = await Fee.find({
      student: studentId,
    }).sort({
      paymentDate: -1,
      createdAt: -1,
    });

    const totalPaid = fees
      .filter((fee) => fee.status === "Paid")
      .reduce((total, fee) => total + Number(fee.amount || 0), 0);

    const pendingFees = fees
      .filter((fee) => fee.status === "Pending" || fee.status === "Partial")
      .reduce((total, fee) => total + Number(fee.amount || 0), 0);

    // -----------------------------------------------
    // RESPONSE
    // -----------------------------------------------

    res.status(200).json({
      success: true,

      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        phone: student.phone,
        rollNumber: student.rollNumber,
        classId: student.classId,
        className: student.className,
        address: student.address,
        gender: student.gender,
        dateOfBirth: student.dateOfBirth,
      },

      stats: {
        attendance: attendancePercentage,
        subjects: subjects.length,
        feesPaid: totalPaid,
        feesDue: pendingFees,
        className: student.className || "",
      },

      attendanceSummary: {
        total: totalAttendance,
        present: presentAttendance,
        late: lateAttendance,
        absent: absentAttendance,
        percentage: attendancePercentage,
      },

      subjects,

      recentAttendance: attendance.slice(0, 5),

      recentFees: fees.slice(0, 5),

      // Timetable/notice system is not present in current backend.
      todaySchedule: [],
      notices: [],
    });
  } catch (error) {
    console.error("Student Dashboard Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load student dashboard.",
      error: error.message,
    });
  }
};

// =====================================================
// STUDENT PROFILE
// GET /api/student/profile
// =====================================================

export const getStudentProfile = async (req, res) => {
  try {
    if (!checkStudent(req, res)) return;

    const student = await User.findOne({
      _id: req.user._id,
      role: "Student",
    })
      .select("-password")
      .populate("classId", "name room teacher");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found.",
      });
    }

    res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    console.error("Student Profile Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load student profile.",
      error: error.message,
    });
  }
};

// =====================================================
// STUDENT SUBJECTS
// GET /api/student/subjects
// =====================================================

export const getStudentSubjects = async (req, res) => {
  try {
    if (!checkStudent(req, res)) return;

    const student = await User.findOne({
      _id: req.user._id,
      role: "Student",
    }).select("classId className");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    let subjects = [];

    // -----------------------------------------------
    // PRIMARY: CLASS ID
    // -----------------------------------------------

    if (student.classId) {
      subjects = await Subject.find({
        classId: student.classId,
      })
        .populate("teacher", "name email subject")
        .sort({ name: 1 });
    }

    // -----------------------------------------------
    // FALLBACK: CLASS NAME
    // -----------------------------------------------

    if (subjects.length === 0 && student.className) {
      subjects = await Subject.find({
        className: student.className,
      })
        .populate("teacher", "name email subject")
        .sort({ name: 1 });
    }

    res.status(200).json({
      success: true,
      classId: student.classId,
      className: student.className,
      count: subjects.length,
      subjects,
    });
  } catch (error) {
    console.error("Student Subjects Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load student subjects.",
      error: error.message,
    });
  }
};

// =====================================================
// STUDENT ATTENDANCE
// GET /api/student/attendance
// =====================================================

export const getStudentAttendance = async (req, res) => {
  try {
    if (!checkStudent(req, res)) return;

    const attendance = await Attendance.find({
      student: req.user._id,
    })
      .populate("student", "name email rollNumber className")
      .sort({
        date: -1,
        createdAt: -1,
      });

    const total = attendance.length;

    const present = attendance.filter(
      (item) => item.status === "Present",
    ).length;

    const absent = attendance.filter((item) => item.status === "Absent").length;

    const late = attendance.filter((item) => item.status === "Late").length;

    const percentage =
      total > 0 ? Number((((present + late) / total) * 100).toFixed(2)) : 0;

    res.status(200).json({
      success: true,

      summary: {
        total,
        present,
        absent,
        late,
        percentage,
      },

      attendance,
    });
  } catch (error) {
    console.error("Student Attendance Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load student attendance.",
      error: error.message,
    });
  }
};

// =====================================================
// STUDENT FEES
// GET /api/student/fees
// =====================================================

export const getStudentFees = async (req, res) => {
  try {
    if (!checkStudent(req, res)) return;

    const fees = await Fee.find({
      student: req.user._id,
    }).sort({
      paymentDate: -1,
      createdAt: -1,
    });

    const totalPaid = fees
      .filter((fee) => fee.status === "Paid")
      .reduce((total, fee) => total + Number(fee.amount || 0), 0);

    const totalPending = fees
      .filter((fee) => fee.status === "Pending" || fee.status === "Partial")
      .reduce((total, fee) => total + Number(fee.amount || 0), 0);

    res.status(200).json({
      success: true,

      summary: {
        totalRecords: fees.length,
        totalPaid,
        totalPending,
      },

      fees,
    });
  } catch (error) {
    console.error("Student Fees Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load student fees.",
      error: error.message,
    });
  }
};
