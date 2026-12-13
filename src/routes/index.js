import { Router } from "express";
import { getJwtToken } from "../controllers/auth.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";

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

export default router;
