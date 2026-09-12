


import User from "../models/User.js";
import Class from "../models/Class.js";
import Subject from "../models/Subject.js";
import Fee from "../models/Fee.js";
import Attendance from "../models/Attendance.js";

export const getDashboard = async (req, res) => {
  try {
    const [
      totalStudents,
      totalTeachers,
      totalClasses,
      totalSubjects,
      totalFees,
      totalAttendance,
    ] = await Promise.all([
      User.countDocuments({ role: "Student" }),
      User.countDocuments({ role: "Teacher" }),
      Class.countDocuments(),
      Subject.countDocuments(),
      Fee.countDocuments(),
      Attendance.countDocuments(),
    ]);

    res.status(200).json({
      success: true,

      data: {
        totalStudents,
        totalTeachers,
        totalClasses,
        totalSubjects,
        totalFees,
        totalAttendance,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};