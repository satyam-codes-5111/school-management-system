import mongoose from "mongoose";

const feeSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    studentName: {
      type: String,
      required: true,
    },

    className: {
      type: String,
      default: "",
    },

    feeType: {
      type: String,
      default: "Tuition Fee",
    },

    totalAmount: {
      type: Number,
      default: 0,
    },

    amount: {
      type: Number,
      required: true,
    },

    paymentDate: {
      type: Date,
      default: Date.now,
    },

    paymentMethod: {
      type: String,
      enum: ["Cash", "UPI", "Card", "Bank Transfer", "Online"],
      default: "Cash",
    },

    status: {
      type: String,
      enum: ["Paid", "Pending", "Partial"],
      default: "Paid",
    },

    transactionId: {
      type: String,
      default: "",
    },

    remarks: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

const Fee = mongoose.model("Fee", feeSchema);

export default Fee;
