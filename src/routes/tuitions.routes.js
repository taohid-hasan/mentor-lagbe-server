import { Router } from "express";
import {
  getLatestTuitions,
  getPublicTuitionById,
  getPublicTuitions,
  getTuitionFilters,
} from "../controllers/tuitions.controller.js";
import { getPublicTuitionReviews } from "../controllers/reviews.controller.js";

const router = Router();

router.get("/", getPublicTuitions);
router.get("/latest", getLatestTuitions);
router.get("/filters", getTuitionFilters);
router.get("/:id/reviews", getPublicTuitionReviews);
router.get("/:id", getPublicTuitionById);

export default router;
