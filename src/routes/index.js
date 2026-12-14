import { Router } from "express";
import { getJwtToken } from "../controllers/auth.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";
import usersRouter from "./users.routes.js";
import adminRouter from "./admin.routes.js";
import tuitionsRouter from "./tuitions.routes.js";
import tutorRouter from "./tutor.routes.js";
import studentRouter from "./student.routes.js";
import paymentsRouter from "./payments.routes.js";

const router = Router();

router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

router.get("/jwt", getJwtToken);

router.get("/protected-test", verifyToken, (req, res) => {
  res.status(200).json({
    message: "Protected route accessible",
    user: req.user,
  });
});

router.use("/users", usersRouter);
router.use("/admin", adminRouter);
router.use("/tuitions", tuitionsRouter);
router.use("/tutor", tutorRouter);
router.use("/student", studentRouter);
router.use("/payments", paymentsRouter);

export default router;
