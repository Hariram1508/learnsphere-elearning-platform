import { Router } from "express";
import {
  enroll,
  getCertificate,
  myEnrollments,
  submitQuiz,
  updateProgress,
  verifyCertificate
} from "../controllers/enrollmentController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.get("/certificates/verify/:certificateId", verifyCertificate);
router.get("/my", protect, myEnrollments);
router.post("/:courseId", protect, enroll);
router.patch("/:courseId/progress", protect, updateProgress);
router.post("/:courseId/quiz", protect, submitQuiz);
router.get("/:courseId/certificate", protect, getCertificate);

export default router;
