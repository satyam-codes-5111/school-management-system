import User from "../models/User.js";

// ========================================
// GET ALL STUDENTS
// ADMIN ONLY
// ========================================
export const getStudents = async (req, res) => {
  try {
    const students = await User.find({
      role: "Student",
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      students,
    });
  } catch (error) {
    console.error("Get Students Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch students.",
    });
  }
};

// ========================================
// GET SINGLE STUDENT
//
// Admin    -> Any student
// Student  -> Own profile only
// Teacher  -> Not allowed
// ========================================
export const getStudent = async (req, res) => {
  try {
    // ------------------------------------
    // ADMIN
    // ------------------------------------
    if (req.user.role === "Admin") {
      const student = await User.findOne({
        _id: req.params.id,
        role: "Student",
      }).select("-password");

      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student not found.",
        });
      }

      return res.status(200).json({
        success: true,
        student,
      });
    }

    // ------------------------------------
    // STUDENT - OWN PROFILE ONLY
    // ------------------------------------
    if (req.user.role === "Student") {
      if (req.user._id.toString() !== req.params.id.toString()) {
        return res.status(403).json({
          success: false,
          message: "You can only view your own profile.",
        });
      }

      const student = await User.findOne({
        _id: req.user._id,
        role: "Student",
      }).select("-password");

      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student not found.",
        });
      }

      return res.status(200).json({
        success: true,
        student,
      });
    }

    // ------------------------------------
    // TEACHER
    // ------------------------------------
    return res.status(403).json({
      success: false,
      message: "Teachers cannot access student profiles.",
    });
  } catch (error) {
    console.error("Get Student Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch student.",
    });
  }
};

// ========================================
// UPDATE STUDENT
// ADMIN ONLY
// ========================================
export const updateStudent = async (req, res) => {
  try {
    // Password and role must NOT be changed
    // through this endpoint.
    const { password, role, _id, ...updateData } = req.body;

    const student = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "Student",
      },
      updateData,
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Student updated successfully.",
      student,
    });
  } catch (error) {
    console.error("Update Student Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
