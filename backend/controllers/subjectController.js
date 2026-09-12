import mongoose from "mongoose";
import Subject from "../models/Subject.js";
import User from "../models/User.js";

// GET ALL SUBJECTS
export const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find()
      .populate("teacher", "name email subject")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      subjects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE SUBJECT
export const getSubject = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID.",
      });
    }

    const subject = await Subject.findById(req.params.id).populate(
      "teacher",
      "name email subject",
    );

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found.",
      });
    }

    res.status(200).json({
      success: true,
      subject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE SUBJECT
export const createSubject = async (req, res) => {
  try {
    const { name, code, teacher, className, description } = req.body;

    if (!name || !code) {
      return res.status(400).json({
        success: false,
        message: "Name and code are required.",
      });
    }

    if (teacher) {
      if (!mongoose.Types.ObjectId.isValid(teacher)) {
        return res.status(400).json({
          success: false,
          message: "Invalid teacher ID.",
        });
      }

      const teacherUser = await User.findOne({
        _id: teacher,
        role: "Teacher",
      });

      if (!teacherUser) {
        return res.status(400).json({
          success: false,
          message: "Invalid teacher.",
        });
      }
    }

    const subject = await Subject.create({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      teacher: teacher || null,
      className: className || "",
      description: description || "",
    });

    res.status(201).json({
      success: true,
      message: "Subject created successfully.",
      subject,
    });
  } catch (error) {
    // Duplicate subject code
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Subject code already exists.",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE SUBJECT
export const updateSubject = async (req, res) => {
  try {
    const { name, code, teacher, className, description } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID.",
      });
    }

    if (!name || !code) {
      return res.status(400).json({
        success: false,
        message: "Name and code are required.",
      });
    }

    if (teacher) {
      if (!mongoose.Types.ObjectId.isValid(teacher)) {
        return res.status(400).json({
          success: false,
          message: "Invalid teacher ID.",
        });
      }

      const teacherUser = await User.findOne({
        _id: teacher,
        role: "Teacher",
      });

      if (!teacherUser) {
        return res.status(400).json({
          success: false,
          message: "Invalid teacher.",
        });
      }
    }

    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        teacher: teacher || null,
        className: className || "",
        description: description || "",
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("teacher", "name email subject");

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Subject updated successfully.",
      subject,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Subject code already exists.",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE SUBJECT
export const deleteSubject = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID.",
      });
    }

    const subject = await Subject.findByIdAndDelete(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Subject deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
