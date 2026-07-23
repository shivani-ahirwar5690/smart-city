import express from "express";
import {
  getAssignedComplaints,
  updateStatus,
  getWorkersController
} from "../controllers/complaint.controller.js";

import { protect, authorizeRoles } from "../middleware/auth.middleware.js";

const router = express.Router();

// 🛠 Worker dashboard (assigned complaints)
router.get(
  "/dashboard",
  protect,
  authorizeRoles("worker"),
  getAssignedComplaints
);

router.get(
  "/workers",
  protect,
  authorizeRoles("admin"),
  getWorkersController
);

// 🔄 Update status (only assigned)
router.put(
  "/status/:id",
  protect,
  authorizeRoles("worker"),
  updateStatus
);

export default router;