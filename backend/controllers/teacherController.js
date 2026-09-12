import User from "../models/User.js";
import Class from "../models/Class.js";
import Subject from "../models/Subject.js";
/*
========================================
GET ALL TEACHERS
Admin use karega
========================================
*/
export const getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({
      role: "Teacher",
    })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      teachers,
    });
  } catch (error) {
    console.error("Get Teachers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch teachers",
    });
  }
};

/*
========================================
GET SINGLE TEACHER
Admin use karega
========================================
*/
export const getTeacher = async (req, res) => {
  try {
    const teacher = await User.findOne({
      _id: req.params.id,
      role: "Teacher",
    }).select("-password");

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    return res.status(200).json({
      success: true,
      teacher,
    });
  } catch (error) {
    console.error("Get Teacher Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch teacher",
    });
  }
};

/*
========================================
UPDATE TEACHER
Admin use karega
========================================
*/
export const updateTeacher = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "phone",
      "address",
      "gender",
      "dateOfBirth",
      "subject",
      "qualification",
      "joiningDate",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const teacher = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "Teacher",
      },
      updateData,
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Teacher updated successfully",
      teacher,
    });
  } catch (error) {
    console.error("Update Teacher Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update teacher",
    });
  }
};

/*
========================================
GET LOGGED-IN TEACHER PROFILE
Teacher use karega
========================================
*/
export const getMyProfile = async (req, res) => {
  try {
    const teacher = await User.findOne({
      _id: req.user._id,
      role: "Teacher",
    }).select("-password");

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      teacher,
    });
  } catch (error) {
    console.error("Get My Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
};

/*
========================================
UPDATE LOGGED-IN TEACHER PROFILE
Teacher apni profile update karega
========================================
*/
export const updateMyProfile = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "phone",
      "address",
      "gender",
      "dateOfBirth",
      "subject",
      "qualification",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const teacher = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        role: "Teacher",
      },
      updateData,
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      teacher,
    });
  } catch (error) {
    console.error("Update My Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};

// =====================================================
// TEACHER - MY CLASSES
// =====================================================
export const getMyClasses = async (req, res) => {
  try {
    const teacherId = req.user._id;

    const classes = await Class.find({
      teacher: teacherId,
    })
      .populate("teacher", "name email employeeId subject")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: classes.length,
      classes,
    });
  } catch (error) {
    console.error("Get My Classes Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load teacher classes",
      error: error.message,
    });
  }
};

// =====================================================
// TEACHER - MY STUDENTS
// =====================================================

export const getMyStudents = async (req, res) => {
  try {
    const teacherId = req.user._id;

    // Teacher ke assigned classes
    const classes = await Class.find({
      teacher: teacherId,
    }).select("_id name room");

    if (classes.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        students: [],
      });
    }

    const classIds = classes.map((item) => item._id);

    const { classId } = req.query;

    let selectedClassIds = classIds;

    // Specific class filter
    if (classId) {
      const hasAccess = classes.some(
        (item) => item._id.toString() === classId
      );

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: "You do not have access to this class.",
        });
      }

      selectedClassIds = [classId];
    }

    const students = await User.find({
      role: "Student",
      classId: { $in: selectedClassIds },
    })
      .select("-password")
      .populate("classId", "name room")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    console.error("Get My Students Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load teacher students",
      error: error.message,
    });
  }
};

// =====================================================
// TEACHER - MY SUBJECTS
// =====================================================

export const getMySubjects = async (req, res) => {
  try {
    const teacherId = req.user._id;

    const subjects = await Subject.find({
      teacher: teacherId,
    })
      .populate("teacher", "name email employeeId")
      .populate("classId", "name room")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: subjects.length,
      subjects,
    });
  } catch (error) {
    console.error("Get My Subjects Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load teacher subjects",
      error: error.message,
    });
  }
};