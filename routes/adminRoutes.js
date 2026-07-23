import express from "express";
import {
  getAllComplaints,
  assignWorker,
  updateStatus
} from "../controllers/complaint.controller.js";

import { protect, authorizeRoles } from "../middleware/auth.middleware.js";

const router = express.Router();

// 👑 Admin dashboard (all complaints)
router.get(
  "/dashboard",
  protect,
  authorizeRoles("admin"),
  getAllComplaints
);

// 👷 Assign worker
router.put(
  "/assign",
  protect,
  authorizeRoles("admin"),
  assignWorker
);

// 🔄 Update status (admin can update any)
router.put(
  "/status/:id",
  protect,
  authorizeRoles("admin"),
  updateStatus
);

export default router;