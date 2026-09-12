import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/User.js";
import Class from "../models/Class.js";
import Subject from "../models/Subject.js";

/* =========================================================
   HELPERS
========================================================= */

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const sendError = (res, status, message, error = null) => {
  return res.status(status).json({
    success: false,
    message,
    ...(error ? { error: error.message } : {}),
  });
};

const updateClassStudentCount = async (classId) => {
  if (!classId || !isValidId(classId)) return;

  const count = await User.countDocuments({
    role: "Student",
    classId,
  });

  await Class.findByIdAndUpdate(classId, {
    students: count,
  });
};

/* =========================================================
   GET ALL USERS
========================================================= */

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .populate("classId", "name room")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get All Users Error:", error);
    return sendError(res, 500, "Failed to load users", error);
  }
};

/* =========================================================
   GET TEACHERS
========================================================= */

export const getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({
      role: "Teacher",
    })
      .select("-password")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: teachers.length,
      teachers,
    });
  } catch (error) {
    console.error("Get Teachers Error:", error);
    return sendError(res, 500, "Failed to load teachers", error);
  }
};

/* =========================================================
   GET STUDENTS
========================================================= */

export const getStudents = async (req, res) => {
  try {
    const students = await User.find({
      role: "Student",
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
    console.error("Get Students Error:", error);
    return sendError(res, 500, "Failed to load students", error);
  }
};

/* =========================================================
   CREATE TEACHER
========================================================= */

export const createTeacher = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      address,
      gender,
      dateOfBirth,
      subject,
      qualification,
      joiningDate,
      employeeId,
    } = req.body;

    if (!name || !email) {
      return sendError(res, 400, "Name and email are required.");
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return sendError(res, 409, "Email already exists.");
    }

    const finalPassword = password || "Teacher@123";

    if (finalPassword.length < 6) {
      return sendError(res, 400, "Password must be at least 6 characters.");
    }

    const hashedPassword = await bcrypt.hash(finalPassword, 10);

    const teacher = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "Teacher",
      phone: phone || "",
      address: address || "",
      gender: gender || "",
      dateOfBirth: dateOfBirth || "",
      subject: subject || "",
      qualification: qualification || "",
      joiningDate: joiningDate || "",
      employeeId: employeeId || "",
      isActive: true,
    });

    const safeTeacher = teacher.toObject();
    delete safeTeacher.password;

    return res.status(201).json({
      success: true,
      message: "Teacher created successfully.",
      teacher: safeTeacher,
      generatedPassword: password ? undefined : finalPassword,
    });
  } catch (error) {
    console.error("Create Teacher Error:", error);
    return sendError(res, 500, "Failed to create teacher", error);
  }
};

/* =========================================================
   CREATE STUDENT
========================================================= */

export const createStudent = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      address,
      gender,
      dateOfBirth,
      classId,
      className,
      rollNumber,
    } = req.body;

    if (!name || !email) {
      return sendError(res, 400, "Name and email are required.");
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return sendError(res, 409, "Email already exists.");
    }

    const finalPassword = password || "Student@123";

    if (finalPassword.length < 6) {
      return sendError(res, 400, "Password must be at least 6 characters.");
    }

    let selectedClass = null;

    if (classId) {
      if (!isValidId(classId)) {
        return sendError(res, 400, "Invalid class ID.");
      }

      selectedClass = await Class.findById(classId);

      if (!selectedClass) {
        return sendError(res, 404, "Class not found.");
      }
    }

    const hashedPassword = await bcrypt.hash(finalPassword, 10);

    const student = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "Student",
      phone: phone || "",
      address: address || "",
      gender: gender || "",
      dateOfBirth: dateOfBirth || "",
      classId: selectedClass?._id || null,
      className: selectedClass?.name || className || "",
      rollNumber: rollNumber || "",
      isActive: true,
    });

    if (selectedClass) {
      await updateClassStudentCount(selectedClass._id);
    }

    const safeStudent = student.toObject();
    delete safeStudent.password;

    return res.status(201).json({
      success: true,
      message: "Student created successfully.",
      student: safeStudent,
      generatedPassword: password ? undefined : finalPassword,
    });
  } catch (error) {
    console.error("Create Student Error:", error);
    return sendError(res, 500, "Failed to create student", error);
  }
};

/* =========================================================
   DELETE TEACHER
========================================================= */

export const deleteTeacher = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(res, 400, "Invalid teacher ID.");
    }

    const teacher = await User.findOne({
      _id: id,
      role: "Teacher",
    });

    if (!teacher) {
      return sendError(res, 404, "Teacher not found.");
    }

    // Remove teacher from all classes
    await Class.updateMany(
      { teacher: teacher._id },
      { $set: { teacher: null } },
    );

    // Remove teacher from all subjects
    await Subject.updateMany(
      { teacher: teacher._id },
      {
        $set: {
          teacher: null,
        },
      },
    );

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Teacher deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Teacher Error:", error);
    return sendError(res, 500, "Failed to delete teacher", error);
  }
};

/* =========================================================
   DELETE STUDENT
========================================================= */

export const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(res, 400, "Invalid student ID.");
    }

    const student = await User.findOne({
      _id: id,
      role: "Student",
    });

    if (!student) {
      return sendError(res, 404, "Student not found.");
    }

    const oldClassId = student.classId;

    await User.findByIdAndDelete(id);

    if (oldClassId) {
      await updateClassStudentCount(oldClassId);
    }

    return res.status(200).json({
      success: true,
      message: "Student deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Student Error:", error);
    return sendError(res, 500, "Failed to delete student", error);
  }
};

/* =========================================================
   GET ASSIGNMENT DATA
========================================================= */

export const getAssignmentData = async (req, res) => {
  try {
    const [teachers, students, classes, subjects] = await Promise.all([
      User.find({
        role: "Teacher",
        isActive: { $ne: false },
      })
        .select("-password")
        .sort({ name: 1 }),

      User.find({
        role: "Student",
        isActive: { $ne: false },
      })
        .select("-password")
        .populate("classId", "name room")
        .sort({ name: 1 }),

      Class.find()
        .populate("teacher", "name email employeeId phone subject")
        .sort({ name: 1 }),

      Subject.find()
        .populate("teacher", "name email employeeId phone subject")
        .populate("classId", "name room")
        .sort({ name: 1 }),
    ]);

    return res.status(200).json({
      success: true,
      teachers,
      students,
      classes,
      subjects,
    });
  } catch (error) {
    console.error("Get Assignment Data Error:", error);
    return sendError(res, 500, "Failed to load assignment data", error);
  }
};

/* =========================================================
   ASSIGN TEACHER → CLASS
========================================================= */

export const assignTeacherToClass = async (req, res) => {
  try {
    const { teacherId, classId } = req.body;

    if (!teacherId || !classId) {
      return sendError(res, 400, "Teacher ID and Class ID are required.");
    }

    if (!isValidId(teacherId) || !isValidId(classId)) {
      return sendError(res, 400, "Invalid Teacher or Class ID.");
    }

    const [teacher, classData] = await Promise.all([
      User.findOne({
        _id: teacherId,
        role: "Teacher",
      }),
      Class.findById(classId),
    ]);

    if (!teacher) {
      return sendError(res, 404, "Teacher not found.");
    }

    if (!classData) {
      return sendError(res, 404, "Class not found.");
    }

    classData.teacher = teacher._id;

    await classData.save();

    const updatedClass = await Class.findById(classData._id).populate(
      "teacher",
      "name email employeeId phone subject",
    );

    return res.status(200).json({
      success: true,
      message: "Teacher assigned to class successfully.",
      class: updatedClass,
    });
  } catch (error) {
    console.error("Assign Teacher Class Error:", error);
    return sendError(res, 500, "Failed to assign teacher to class", error);
  }
};

/* =========================================================
   REMOVE TEACHER ← CLASS
========================================================= */

export const removeTeacherFromClass = async (req, res) => {
  try {
    const { classId } = req.body;

    if (!classId) {
      return sendError(res, 400, "Class ID is required.");
    }

    if (!isValidId(classId)) {
      return sendError(res, 400, "Invalid class ID.");
    }

    const classData = await Class.findById(classId);

    if (!classData) {
      return sendError(res, 404, "Class not found.");
    }

    classData.teacher = null;

    await classData.save();

    return res.status(200).json({
      success: true,
      message: "Teacher removed from class successfully.",
    });
  } catch (error) {
    console.error("Remove Teacher Class Error:", error);
    return sendError(res, 500, "Failed to remove teacher from class", error);
  }
};

/* =========================================================
   ASSIGN STUDENT → CLASS
========================================================= */

export const assignStudentToClass = async (req, res) => {
  try {
    const { studentId, classId } = req.body;

    if (!studentId || !classId) {
      return sendError(res, 400, "Student ID and Class ID are required.");
    }

    if (!isValidId(studentId) || !isValidId(classId)) {
      return sendError(res, 400, "Invalid Student or Class ID.");
    }

    const [student, newClass] = await Promise.all([
      User.findOne({
        _id: studentId,
        role: "Student",
      }),
      Class.findById(classId),
    ]);

    if (!student) {
      return sendError(res, 404, "Student not found.");
    }

    if (!newClass) {
      return sendError(res, 404, "Class not found.");
    }

    const oldClassId = student.classId;

    student.classId = newClass._id;
    student.className = newClass.name;

    await student.save();

    // Update old class count
    if (oldClassId && oldClassId.toString() !== newClass._id.toString()) {
      await updateClassStudentCount(oldClassId);
    }

    // Update new class count
    await updateClassStudentCount(newClass._id);

    const updatedStudent = await User.findById(student._id)
      .select("-password")
      .populate("classId", "name room");

    return res.status(200).json({
      success: true,
      message: "Student assigned to class successfully.",
      student: updatedStudent,
    });
  } catch (error) {
    console.error("Assign Student Class Error:", error);
    return sendError(res, 500, "Failed to assign student to class", error);
  }
};

/* =========================================================
   REMOVE STUDENT ← CLASS
========================================================= */

export const removeStudentFromClass = async (req, res) => {
  try {
    const { studentId } = req.body;

    if (!studentId) {
      return sendError(res, 400, "Student ID is required.");
    }

    if (!isValidId(studentId)) {
      return sendError(res, 400, "Invalid student ID.");
    }

    const student = await User.findOne({
      _id: studentId,
      role: "Student",
    });

    if (!student) {
      return sendError(res, 404, "Student not found.");
    }

    const oldClassId = student.classId;

    student.classId = null;
    student.className = "";

    await student.save();

    if (oldClassId) {
      await updateClassStudentCount(oldClassId);
    }

    return res.status(200).json({
      success: true,
      message: "Student removed from class successfully.",
    });
  } catch (error) {
    console.error("Remove Student Class Error:", error);
    return sendError(res, 500, "Failed to remove student from class", error);
  }
};

/* =========================================================
   ASSIGN TEACHER → SUBJECT → CLASS
========================================================= */

export const assignTeacherSubjectClass = async (req, res) => {
  try {
    const { teacherId, subjectId, classId } = req.body;

    if (!teacherId || !subjectId || !classId) {
      return sendError(res, 400, "Teacher, Subject and Class are required.");
    }

    if (!isValidId(teacherId) || !isValidId(subjectId) || !isValidId(classId)) {
      return sendError(res, 400, "Invalid assignment ID.");
    }

    const [teacher, subject, classData] = await Promise.all([
      User.findOne({
        _id: teacherId,
        role: "Teacher",
      }),
      Subject.findById(subjectId),
      Class.findById(classId),
    ]);

    if (!teacher) {
      return sendError(res, 404, "Teacher not found.");
    }

    if (!subject) {
      return sendError(res, 404, "Subject not found.");
    }

    if (!classData) {
      return sendError(res, 404, "Class not found.");
    }

    subject.teacher = teacher._id;
    subject.classId = classData._id;
    subject.className = classData.name;

    await subject.save();

    const updatedSubject = await Subject.findById(subject._id)
      .populate("teacher", "name email employeeId phone subject")
      .populate("classId", "name room");

    return res.status(200).json({
      success: true,
      message: "Subject assigned to teacher and class successfully.",
      subject: updatedSubject,
    });
  } catch (error) {
    console.error("Assign Teacher Subject Class Error:", error);
    return sendError(res, 500, "Failed to assign subject", error);
  }
};

/* =========================================================
   REMOVE SUBJECT ASSIGNMENT
========================================================= */

export const removeSubjectAssignment = async (req, res) => {
  try {
    const { subjectId } = req.body;

    if (!subjectId) {
      return sendError(res, 400, "Subject ID is required.");
    }

    if (!isValidId(subjectId)) {
      return sendError(res, 400, "Invalid subject ID.");
    }

    const subject = await Subject.findById(subjectId);

    if (!subject) {
      return sendError(res, 404, "Subject not found.");
    }

    subject.teacher = null;
    subject.classId = null;
    subject.className = "";

    await subject.save();

    return res.status(200).json({
      success: true,
      message: "Subject assignment removed successfully.",
    });
  } catch (error) {
    console.error("Remove Subject Assignment Error:", error);
    return sendError(res, 500, "Failed to remove subject assignment", error);
  }
};

/* =========================================================
   GET ADMIN PROFILE
========================================================= */

export const getAdminProfile = async (req, res) => {
  try {
    const admin = await User.findById(req.user._id).select("-password");

    if (!admin) {
      return sendError(res, 404, "Admin not found.");
    }

    return res.status(200).json({
      success: true,
      user: admin,
    });
  } catch (error) {
    console.error("Get Admin Profile Error:", error);
    return sendError(res, 500, "Failed to load admin profile", error);
  }
};

/* =========================================================
   UPDATE ADMIN PROFILE
========================================================= */

export const updateAdminProfile = async (req, res) => {
  try {
    const admin = await User.findById(req.user._id);

    if (!admin) {
      return sendError(res, 404, "Admin not found.");
    }

    const { name, phone, address, gender, dateOfBirth } = req.body;

    if (name !== undefined) admin.name = name.trim();
    if (phone !== undefined) admin.phone = phone;
    if (address !== undefined) admin.address = address;
    if (gender !== undefined) admin.gender = gender;
    if (dateOfBirth !== undefined) admin.dateOfBirth = dateOfBirth;

    await admin.save();

    const safeAdmin = admin.toObject();
    delete safeAdmin.password;

    return res.status(200).json({
      success: true,
      message: "Admin profile updated successfully.",
      user: safeAdmin,
    });
  } catch (error) {
    console.error("Update Admin Profile Error:", error);
    return sendError(res, 500, "Failed to update admin profile", error);
  }
};

/* =========================================================
   CHANGE ADMIN PASSWORD
========================================================= */

export const changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return sendError(
        res,
        400,
        "Current password, new password and confirm password are required.",
      );
    }

    if (newPassword.length < 6) {
      return sendError(res, 400, "New password must be at least 6 characters.");
    }

    if (newPassword !== confirmPassword) {
      return sendError(
        res,
        400,
        "New password and confirm password do not match.",
      );
    }

    const admin = await User.findById(req.user._id);

    if (!admin) {
      return sendError(res, 404, "Admin not found.");
    }

    const isMatch = await bcrypt.compare(currentPassword, admin.password);

    if (!isMatch) {
      return sendError(res, 400, "Current password is incorrect.");
    }

    admin.password = await bcrypt.hash(newPassword, 10);

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Change Admin Password Error:", error);
    return sendError(res, 500, "Failed to change password", error);
  }
};

/* =========================================================
   CREATE USER
   ADMIN ONLY
   Supports:
   Admin
   Teacher
   Student
========================================================= */

export const createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      address,
      gender,
      dateOfBirth,
      classId,
      className,
      rollNumber,
      subject,
      qualification,
      joiningDate,
      employeeId,
    } = req.body;

    // ---------------------------------------------
    // VALIDATION
    // ---------------------------------------------

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    if (!role) {
      return res.status(400).json({
        success: false,
        message: "Role is required.",
      });
    }

    const allowedRoles = ["Admin", "Teacher", "Student"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role.",
      });
    }

    // ---------------------------------------------
    // EMAIL
    // ---------------------------------------------
    // Existing frontend currently doesn't send email.
    // Generate one automatically if email is missing.

    let finalEmail = email?.trim().toLowerCase();

    if (!finalEmail) {
      const baseName = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ".")
        .replace(/^\.+|\.+$/g, "");

      let generatedEmail = `${baseName}@school.local`;

      let counter = 1;

      while (await User.findOne({ email: generatedEmail })) {
        generatedEmail = `${baseName}${counter}@school.local`;
        counter++;
      }

      finalEmail = generatedEmail;
    }

    // ---------------------------------------------
    // CHECK EXISTING EMAIL
    // ---------------------------------------------

    const existingUser = await User.findOne({
      email: finalEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists.",
      });
    }

    // ---------------------------------------------
    // PASSWORD
    // ---------------------------------------------

    let finalPassword = password;

    if (!finalPassword) {
      if (role === "Teacher") {
        finalPassword = "Teacher@123";
      } else if (role === "Student") {
        finalPassword = "Student@123";
      } else {
        finalPassword = "Admin@123";
      }
    }

    if (finalPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const hashedPassword = await bcrypt.hash(finalPassword, 10);

    // ---------------------------------------------
    // CLASS
    // ---------------------------------------------

    let selectedClass = null;

    if (classId) {
      if (!isValidId(classId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid class ID.",
        });
      }

      selectedClass = await Class.findById(classId);

      if (!selectedClass) {
        return res.status(404).json({
          success: false,
          message: "Class not found.",
        });
      }
    }

    // ---------------------------------------------
    // CREATE USER
    // ---------------------------------------------

    const user = await User.create({
      name: name.trim(),
      email: finalEmail,
      password: hashedPassword,
      role,

      phone: phone || "",
      address: address || "",
      gender: gender || "",
      dateOfBirth: dateOfBirth || "",

      classId: selectedClass?._id || null,
      className: selectedClass?.name || className || "",
      rollNumber: rollNumber || "",

      subject: subject || "",
      qualification: qualification || "",
      joiningDate: joiningDate || "",
      employeeId: employeeId || "",

      isActive: true,
    });

    // ---------------------------------------------
    // UPDATE CLASS STUDENT COUNT
    // ---------------------------------------------

    if (role === "Student" && selectedClass) {
      await updateClassStudentCount(selectedClass._id);
    }

    // ---------------------------------------------
    // SAFE RESPONSE
    // ---------------------------------------------

    const safeUser = user.toObject();

    delete safeUser.password;

    return res.status(201).json({
      success: true,
      message: `${role} created successfully.`,

      user: safeUser,

      email: finalEmail,

      password: finalPassword,

      generatedEmail: !email,

      generatedPassword: !password,
    });
  } catch (error) {
    console.error("Create User Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create user.",
      error: error.message,
    });
  }
};
