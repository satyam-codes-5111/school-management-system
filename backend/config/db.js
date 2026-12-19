import mongoose from "mongoose";

mongoose.set("bufferCommands", false);

const connectDB = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!uri) {
    console.warn(
      "[AI Studio] MONGO_URI not set — MongoDB not connected, some features may not work",
    );
    return;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.warn(
      "MongoDB not connected — some features may not work:",
      error.message,
    );
  }
};

export default connectDB;