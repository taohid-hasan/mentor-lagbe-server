import { Router } from "express";
import { getAllUsers, updateUserRole } from "../controllers/users.controller.js";
import {
  getAdminTuitions,
  updateTuitionApprovalStatus,
} from "../controllers/adminTuitions.controller.js";
import { verifyAdmin, verifyToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyToken, verifyAdmin);

router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);
router.get("/tuitions", getAdminTuitions);
router.patch("/tuitions/:id/status", updateTuitionApprovalStatus);

export default router;
