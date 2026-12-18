import { Router } from "express";
import { enroll, myEnrollments, updateProgress } from "../controllers/enrollmentController.js";
import { allowRoles, protect } from "../middleware/auth.js";
const router = Router();
router.get("/my", protect, allowRoles("student", "admin"), myEnrollments);
router.post("/:courseId", protect, allowRoles("student", "admin"), enroll);
router.patch("/:courseId/progress", protect, allowRoles("student", "admin"), updateProgress);
export default router;
