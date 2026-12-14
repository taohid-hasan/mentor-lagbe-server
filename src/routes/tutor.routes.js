import { Router } from "express";
import {
  createTutorTuition,
  deleteTutorTuition,
  getTutorTuitions,
  toggleTutorTuitionActive,
  updateTutorTuition,
} from "../controllers/tutorTuitions.controller.js";
import {
  getTutorApplicants,
  updateApplicationStatus,
} from "../controllers/applications.controller.js";
import { getTutorStats } from "../controllers/stats.controller.js";
import { verifyToken, verifyTutor } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyToken, verifyTutor);

router.get("/stats", getTutorStats);
router.post("/tuitions", createTutorTuition);
router.get("/tuitions", getTutorTuitions);
router.patch("/tuitions/:id", updateTutorTuition);
router.delete("/tuitions/:id", deleteTutorTuition);
router.patch("/tuitions/:id/toggle", toggleTutorTuitionActive);
router.get("/applicants", getTutorApplicants);
router.patch("/applications/:id/status", updateApplicationStatus);

export default router;
