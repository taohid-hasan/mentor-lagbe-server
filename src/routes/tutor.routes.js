import { Router } from "express";
import {
  createTutorTuition,
  deleteTutorTuition,
  getTutorTuitions,
  toggleTutorTuitionActive,
  updateTutorTuition,
} from "../controllers/tutorTuitions.controller.js";
import { verifyToken, verifyTutor } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyToken, verifyTutor);

router.post("/tuitions", createTutorTuition);
router.get("/tuitions", getTutorTuitions);
router.patch("/tuitions/:id", updateTutorTuition);
router.delete("/tuitions/:id", deleteTutorTuition);
router.patch("/tuitions/:id/toggle", toggleTutorTuitionActive);

export default router;
