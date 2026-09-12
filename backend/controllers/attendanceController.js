import Attendance from "../models/Attendance.js";
import User from "../models/User.js";
import Subject from "../models/Subject.js";

// =====================================================
// GET ALL ATTENDANCE
// Admin Only
// =====================================================

export const getAllAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find()
      .populate("student", "name email className rollNumber")
      .populate("teacher", "name email employeeId")
      .populate("subject", "name code")
      .sort({ date: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: attendance.length,
      attendance,
    });
  } catch (error) {
    console.error("Get attendance error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance",
      error: error.message,
    });
  }
};

// =====================================================
// GET ATTENDANCE BY STUDENT
// Admin OR Own Student
// =====================================================

export const getAttendanceByStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    // -------------------------------------------------
    // Student can only see own attendance
    // -------------------------------------------------

    if (req.user.role === "Student" && req.user._id.toString() !== studentId) {
      return res.status(403).json({
        success: false,
        message: "You can only view your own attendance",
      });
    }

    // Teacher is not allowed here
    if (req.user.role === "Teacher") {
      return res.status(403).json({
        success: false,
        message: "Teachers cannot access this endpoint",
      });
    }

    const attendance = await Attendance.find({
      student: studentId,
    })
      .populate("student", "name email className rollNumber")
      .populate("teacher", "name email employeeId")
      .populate("subject", "name code")
      .sort({ date: -1 });

    // -------------------------------------------------
    // Calculate summary
    // -------------------------------------------------

    const total = attendance.length;

    const present = attendance.filter(
      (item) => item.status === "Present",
    ).length;

    const late = attendance.filter((item) => item.status === "Late").length;

    const absent = attendance.filter((item) => item.status === "Absent").length;

    const attended = present + late;

    const percentage =
      total > 0 ? Number(((attended / total) * 100).toFixed(2)) : 0;

    res.status(200).json({
      success: true,
      studentId,
      summary: {
        total,
        present,
        late,
        absent,
        percentage,
      },
      attendance,
    });
  } catch (error) {
    console.error("Get student attendance error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch student attendance",
      error: error.message,
    });
  }
};

// =====================================================
// CREATE ATTENDANCE
// Admin Only
// =====================================================

export const createAttendance = async (req, res) => {
  try {
    const { student, teacher, subject, subjectName, date, status, remarks } =
      req.body;

    // -------------------------------------------------
    // Required fields
    // -------------------------------------------------

    if (!student || !date || !status) {
      return res.status(400).json({
        success: false,
        message: "Student, date and status are required",
      });
    }

    // -------------------------------------------------
    // Validate status
    // -------------------------------------------------

    const allowedStatuses = ["Present", "Absent", "Late"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status",
      });
    }

    // -------------------------------------------------
    // Find student
    // -------------------------------------------------

    const studentData = await User.findOne({
      _id: student,
      role: "Student",
    });

    if (!studentData) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // -------------------------------------------------
    // Subject validation
    // Subject is optional for backward compatibility
    // -------------------------------------------------

    let subjectData = null;
    let finalSubjectName = subjectName || "";

    if (subject) {
      subjectData = await Subject.findById(subject);

      if (!subjectData) {
        return res.status(404).json({
          success: false,
          message: "Subject not found",
        });
      }

      finalSubjectName = subjectData.name;
    }

    // -------------------------------------------------
    // Teacher validation
    // Teacher is optional
    // -------------------------------------------------

    let teacherData = null;

    if (teacher) {
      teacherData = await User.findOne({
        _id: teacher,
        role: "Teacher",
      });

      if (!teacherData) {
        return res.status(404).json({
          success: false,
          message: "Teacher not found",
        });
      }
    }

    // -------------------------------------------------
    // Create attendance
    // -------------------------------------------------

    const attendance = await Attendance.create({
      student: studentData._id,
      studentName: studentData.name,
      className: studentData.className || "",

      teacher: teacherData ? teacherData._id : null,

      subject: subjectData ? subjectData._id : null,
      subjectName: finalSubjectName,

      date,
      status,
      remarks: remarks || "",
    });

    // -------------------------------------------------
    // Return populated document
    // -------------------------------------------------

    const result = await Attendance.findById(attendance._id)
      .populate("student", "name email className rollNumber")
      .populate("teacher", "name email employeeId")
      .populate("subject", "name code");

    res.status(201).json({
      success: true,
      message: "Attendance created successfully",
      attendance: result,
    });
  } catch (error) {
    console.error("Create attendance error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create attendance",
      error: error.message,
    });
  }
};

// =====================================================
// UPDATE ATTENDANCE
// Admin Only
// =====================================================

export const updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;

    const { student, teacher, subject, subjectName, date, status, remarks } =
      req.body;

    // -------------------------------------------------
    // Find attendance
    // -------------------------------------------------

    const attendance = await Attendance.findById(id);

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    // -------------------------------------------------
    // Validate status
    // -------------------------------------------------

    if (status) {
      const allowedStatuses = ["Present", "Absent", "Late"];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid attendance status",
        });
      }

      attendance.status = status;
    }

    // -------------------------------------------------
    // Update student
    // -------------------------------------------------

    if (student) {
      const studentData = await User.findOne({
        _id: student,
        role: "Student",
      });

      if (!studentData) {
        return res.status(404).json({
          success: false,
          message: "Student not found",
        });
      }

      attendance.student = studentData._id;
      attendance.studentName = studentData.name;
      attendance.className = studentData.className || "";
    }

    // -------------------------------------------------
    // Update teacher
    // -------------------------------------------------

    if (teacher !== undefined) {
      if (!teacher) {
        attendance.teacher = null;
      } else {
        const teacherData = await User.findOne({
          _id: teacher,
          role: "Teacher",
        });

        if (!teacherData) {
          return res.status(404).json({
            success: false,
            message: "Teacher not found",
          });
        }

        attendance.teacher = teacherData._id;
      }
    }

    // -------------------------------------------------
    // Update subject
    // -------------------------------------------------

    if (subject !== undefined) {
      if (!subject) {
        attendance.subject = null;
        attendance.subjectName = subjectName || "";
      } else {
        const subjectData = await Subject.findById(subject);

        if (!subjectData) {
          return res.status(404).json({
            success: false,
            message: "Subject not found",
          });
        }

        attendance.subject = subjectData._id;
        attendance.subjectName = subjectData.name;
      }
    } else if (subjectName !== undefined) {
      attendance.subjectName = subjectName;
    }

    // -------------------------------------------------
    // Other fields
    // -------------------------------------------------

    if (date !== undefined) {
      attendance.date = date;
    }

    if (remarks !== undefined) {
      attendance.remarks = remarks;
    }

    await attendance.save();

    const result = await Attendance.findById(attendance._id)
      .populate("student", "name email className rollNumber")
      .populate("teacher", "name email employeeId")
      .populate("subject", "name code");

    res.status(200).json({
      success: true,
      message: "Attendance updated successfully",
      attendance: result,
    });
  } catch (error) {
    console.error("Update attendance error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update attendance",
      error: error.message,
    });
  }
};

// =====================================================
// DELETE ATTENDANCE
// Admin Only
// =====================================================

export const deleteAttendance = async (req, res) => {
  try {
    const { id } = req.params;

    const attendance = await Attendance.findById(id);

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    await Attendance.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Attendance deleted successfully",
    });
  } catch (error) {
    console.error("Delete attendance error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete attendance",
      error: error.message,
    });
  }
};

export const getAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find();
    res.status(200).json({
      success: true,
      message: "Attendance records retrieved successfully",
      attendance: attendance,
    });
  } catch (error) {
    console.error("Get attendance error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve attendance records",
      error: error.message,
    });
  }
};
