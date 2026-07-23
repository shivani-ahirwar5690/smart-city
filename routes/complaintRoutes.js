import express from "express";
import {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  assignWorker,
  getAssignedComplaints,
  updateStatus,
  deleteComplaint
} from "../controllers/complaint.controller.js";

import { protect, authorizeRoles } from "../middleware/auth.middleware.js";
// import { upload } from "../middleware/upload.middleware.js";
import { upload } from "../middleware/multer.js";

const router = express.Router();


// ================= USER ROUTES =================

// ✅ create complaint
router.post("/", protect, upload.single("image"), createComplaint);

// ✅ get my complaints (dashboard)
router.get("/my", protect, authorizeRoles("user"), getMyComplaints);

// ✅ delete own complaint
router.delete("/:id", protect, authorizeRoles("user"), deleteComplaint);



// ================= ADMIN ROUTES =================

// ✅ get all complaints
router.get("/", protect, authorizeRoles("admin"), getAllComplaints);

// ✅ assign worker
router.put("/assign/:id", protect, authorizeRoles("admin"), assignWorker);



// ================= WORKER ROUTES =================

// ✅ get assigned complaints
router.get(
  "/assigned",
  protect,
  authorizeRoles("worker"),
  getAssignedComplaints
);



// ================= ADMIN + WORKER =================

// ✅ update status
router.put(
  "/:id/status",
  protect,
  authorizeRoles("admin", "worker"),
  updateStatus
);


export default router;