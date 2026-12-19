import { Router } from "express";
import {
  createCourse,
  deleteCourse,
  getCourse,
  getCourseForManage,
  listCourses,
  myInstructorCourses,
  updateCourse
} from "../controllers/courseController.js";
import { allowRoles, protect } from "../middleware/auth.js";

const router = Router();
router.get("/", listCourses);
router.get("/instructor/my", protect, allowRoles("instructor", "admin"), myInstructorCourses);
router.get("/:id/manage", protect, allowRoles("instructor", "admin"), getCourseForManage);
router.get("/:id", getCourse);
router.post("/", protect, allowRoles("instructor", "admin"), createCourse);
router.put("/:id", protect, allowRoles("instructor", "admin"), updateCourse);
router.delete("/:id", protect, allowRoles("instructor", "admin"), deleteCourse);

export default router;
