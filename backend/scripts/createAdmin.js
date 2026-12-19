import dotenv from "dotenv";
import bcrypt from "bcryptjs";

import connectDB from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const createAdmin = async () => {
  try {
    await connectDB();

    const existingAdmin = await User.findOne({
      role: "Admin",
    });

    if (existingAdmin) {
      console.log("Admin already exists.");
      process.exit(0);
    }

    const password = "Admin@12345";

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      name: "System Admin",
      email: "admin@school.com",
      password: hashedPassword,
      role: "Admin",
    });

    console.log("=================================");
    console.log("Admin created successfully");
    console.log("Email:", admin.email);
    console.log("Password:", password);
    console.log("=================================");

    process.exit(0);
  } catch (error) {
    console.error("Admin creation failed:", error);
    process.exit(1);
  }
};

createAdmin();