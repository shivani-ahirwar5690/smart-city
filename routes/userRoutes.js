// import express from "express";
// import { currentUserController } from "../controllers/auth.controller.js";
// import { protect, authorizeRoles } from "../middleware/auth.js";

// const router = express.Router();

// // ✅ Get current logged-in user
// router.get(
//   "/me",
//   protect,
//   authorizeRoles("user", "admin", "worker"),
//   currentUserController
// );

// export default router;

import express from "express";
import {
  getCurrentUser,
  updateProfile,
  changePassword
} from "../controllers/user.controller.js";
import { protect, authorizeRoles } from "../middleware/auth.middleware.js";


const router = express.Router();



router.get("/me", protect, authorizeRoles("user", "admin", "worker"), getCurrentUser);

router.put("/update", protect, authorizeRoles("user"), updateProfile);

router.put("/change-password", protect, authorizeRoles("user"), changePassword);

export default router;