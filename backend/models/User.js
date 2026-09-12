import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["Admin", "Teacher", "Student"],
      required: true,
    },

    phone: {
      type: String,
      default: "",
    },

    address: {
      type: String,
      default: "",
    },

    gender: {
      type: String,
      default: "",
    },

    dateOfBirth: {
      type: String,
      default: "",
    },

    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      default: null,
    },

    className: {
      type: String,
      default: "",
    },

    rollNumber: {
      type: String,
      default: "",
    },

    subject: {
      type: String,
      default: "",
    },

    qualification: {
      type: String,
      default: "",
    },

    joiningDate: {
      type: String,
      default: "",
    },

        employeeId: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("User", userSchema);