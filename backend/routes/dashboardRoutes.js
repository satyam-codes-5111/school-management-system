import express from "express";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

import {
  getDashboard,
} from "../controllers/dashboardController.js";

const router = express.Router();

router.get(
  "/",
  protect,
  adminOnly,
  getDashboard
);

export default router;