import { Router } from "express";
import { getAllUsers, updateUserRole } from "../controllers/users.controller.js";
import { verifyAdmin, verifyToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyToken, verifyAdmin);

router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);

export default router;
