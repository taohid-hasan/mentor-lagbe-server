import { Router } from "express";
import {
  createStudentApplication,
  deleteStudentApplication,
  getStudentApplications,
} from "../controllers/applications.controller.js";
import {
  addStudentBookmark,
  getStudentBookmarks,
  removeStudentBookmark,
} from "../controllers/bookmarks.controller.js";
import { upsertStudentReview } from "../controllers/reviews.controller.js";
import { getStudentStats } from "../controllers/stats.controller.js";
import { verifyStudent, verifyToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyToken, verifyStudent);

router.get("/stats", getStudentStats);
router.post("/applications", createStudentApplication);
router.get("/applications", getStudentApplications);
router.delete("/applications/:id", deleteStudentApplication);
router.get("/bookmarks", getStudentBookmarks);
router.post("/bookmarks/:tuitionId", addStudentBookmark);
router.delete("/bookmarks/:tuitionId", removeStudentBookmark);
router.post("/tuitions/:id/reviews", upsertStudentReview);

export default router;
