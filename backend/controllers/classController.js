import Class from "../models/Class.js";
import User from "../models/User.js";

// GET ALL CLASSES
export const getClasses = async (req, res) => {
  try {
    const classes = await Class.find()
      .populate("teacher", "name email subject");

    res.status(200).json({
      success: true,
      classes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE CLASS
export const getClass = async (req, res) => {
  try {
    const classData = await Class.findById(req.params.id)
      .populate("teacher", "name email subject");

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: "Class not found.",
      });
    }

    res.json({
      success: true,
      class: classData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE CLASS
export const createClass = async (req, res) => {
  try {
    const {
      name,
      teacher,
      students,
      room,
    } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Class name is required.",
      });
    }

    if (teacher) {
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

    const newClass = await Class.create({
      name,
      teacher: teacher || null,
      students: students || 0,
      room: room || "",
    });

    res.status(201).json({
      success: true,
      message: "Class created successfully.",
      class: newClass,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE CLASS
export const updateClass = async (req, res) => {
  try {
    const {
      name,
      teacher,
      students,
      room,
    } = req.body;

    if (teacher) {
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

    const classData = await Class.findByIdAndUpdate(
      req.params.id,
      {
        name,
        teacher: teacher || null,
        students,
        room,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: "Class not found.",
      });
    }

    res.json({
      success: true,
      message: "Class updated successfully.",
      class: classData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE CLASS
export const deleteClass = async (req, res) => {
  try {
    const classData = await Class.findByIdAndDelete(
      req.params.id
    );

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: "Class not found.",
      });
    }

    res.json({
      success: true,
      message: "Class deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};