import express from "express";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

import {
  getClasses,
  getClass,
  createClass,
  updateClass,
  deleteClass,
} from "../controllers/classController.js";

const router = express.Router();

// ADMIN ONLY
router.get("/", protect, adminOnly, getClasses);

router.get("/:id", protect, adminOnly, getClass);

router.post("/", protect, adminOnly, createClass);

router.put("/:id", protect, adminOnly, updateClass);

router.delete("/:id", protect, adminOnly, deleteClass);

export default router;