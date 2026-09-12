import express from "express";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

import {
  getFees,
  getFee,
  createFee,
  updateFee,
  deleteFee,
} from "../controllers/feeController.js";

const router = express.Router();

// ADMIN ONLY
router.get("/", protect, adminOnly, getFees);

router.get("/:id", protect, adminOnly, getFee);

router.post("/", protect, adminOnly, createFee);

router.put("/:id", protect, adminOnly, updateFee);

router.delete("/:id", protect, adminOnly, deleteFee);

export default router;
