import mongoose from "mongoose";
import Fee from "../models/Fee.js";
import User from "../models/User.js";

// GET ALL FEES
export const getFees = async (req, res) => {
  try {
    const fees = await Fee.find()
      .populate("student", "name email rollNumber className")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      fees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE FEE
export const getFee = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid fee ID.",
      });
    }

    const fee = await Fee.findById(req.params.id).populate(
      "student",
      "name email rollNumber className",
    );

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found.",
      });
    }

    res.status(200).json({
      success: true,
      fee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE FEE
export const createFee = async (req, res) => {
  try {
    const {
      student,
      studentName,
      className,
      amount,
      paymentDate,
      paymentMethod,
      status,
      remarks,
    } = req.body;

    if (!studentName || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Student name and amount are required.",
      });
    }

    if (Number(amount) < 0) {
      return res.status(400).json({
        success: false,
        message: "Amount cannot be negative.",
      });
    }

    // Validate student if ID is provided
    if (student) {
      if (!mongoose.Types.ObjectId.isValid(student)) {
        return res.status(400).json({
          success: false,
          message: "Invalid student ID.",
        });
      }

      const studentUser = await User.findOne({
        _id: student,
        role: "Student",
      });

      if (!studentUser) {
        return res.status(400).json({
          success: false,
          message: "Invalid student.",
        });
      }
    }

    const fee = await Fee.create({
      student: student || null,
      studentName: studentName.trim(),
      className: className || "",
      amount: Number(amount),
      paymentDate: paymentDate || new Date(),
      paymentMethod: paymentMethod || "Cash",
      status: status || "Paid",
      remarks: remarks || "",
    });

    res.status(201).json({
      success: true,
      message: "Fee payment added successfully.",
      fee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE FEE
export const updateFee = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid fee ID.",
      });
    }

    const {
      student,
      studentName,
      className,
      amount,
      paymentDate,
      paymentMethod,
      status,
      remarks,
    } = req.body;

    if (!studentName || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Student name and amount are required.",
      });
    }

    if (Number(amount) < 0) {
      return res.status(400).json({
        success: false,
        message: "Amount cannot be negative.",
      });
    }

    if (student) {
      if (!mongoose.Types.ObjectId.isValid(student)) {
        return res.status(400).json({
          success: false,
          message: "Invalid student ID.",
        });
      }

      const studentUser = await User.findOne({
        _id: student,
        role: "Student",
      });

      if (!studentUser) {
        return res.status(400).json({
          success: false,
          message: "Invalid student.",
        });
      }
    }

    const fee = await Fee.findByIdAndUpdate(
      req.params.id,
      {
        student: student || null,
        studentName: studentName.trim(),
        className: className || "",
        amount: Number(amount),
        paymentDate: paymentDate || new Date(),
        paymentMethod: paymentMethod || "Cash",
        status: status || "Paid",
        remarks: remarks || "",
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Fee updated successfully.",
      fee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE FEE
export const deleteFee = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid fee ID.",
      });
    }

    const fee = await Fee.findByIdAndDelete(req.params.id);

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Fee deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
