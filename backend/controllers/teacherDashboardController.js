import User from "../models/User.js";
import Class from "../models/Class.js";
import Subject from "../models/Subject.js";
import Attendance from "../models/Attendance.js";

export const getTeacherDashboard = async (req, res) => {
  try {
    const teacherId = req.user._id;

    // Teacher
    const teacher = await User.findOne({
      _id: teacherId,
      role: "Teacher",
    }).select("-password");

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    // Teacher's classes
    const classes = await Class.find({
      teacher: teacherId,
    });

    // Teacher's subjects
    const subjects = await Subject.find({
      teacher: teacherId,
    });

    // Total students from assigned classes
    const totalStudents = classes.reduce(
      (total, item) => total + (item.students || 0),
      0,
    );

    // Teacher's attendance
    const attendanceRecords = await Attendance.find({
      teacher: teacherId,
    });

    let attendancePercentage = 0;

    if (attendanceRecords.length > 0) {
      const presentCount = attendanceRecords.filter(
        (item) => item.status === "Present",
      ).length;

      attendancePercentage = Math.round(
        (presentCount / attendanceRecords.length) * 100,
      );
    }

    return res.status(200).json({
      success: true,

      data: {
        teacher,

        totalStudents: totalStudents,

        totalClasses: classes.length,

        totalSubjects: subjects.length,

        attendancePercentage: attendancePercentage,
      },
    });
  } catch (error) {
    console.error("Teacher Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load teacher dashboard",
      error: error.message,
    });
  }
};
