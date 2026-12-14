import { Router } from "express";
import {
  createCheckoutSession,
  verifyPaymentSession,
} from "../controllers/payments.controller.js";
import {
  verifyStudentOrTutor,
  verifyToken,
} from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/checkout", verifyToken, verifyStudentOrTutor, createCheckoutSession);
router.post("/verify", verifyToken, verifyPaymentSession);

export default router;
