import { Router } from "express";
import { allowRoles, protect } from "../middleware/auth.js";
import {
  deleteReview,
  deleteUser,
  getOverview,
  listAllCourses,
  listAllReviews,
  listUsers,
  toggleCoursePublish,
  updateUserRole
} from "../controllers/adminController.js";

const router = Router();
router.use(protect, allowRoles("admin"));

router.get("/overview", getOverview);
router.get("/users", listUsers);
router.patch("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);
router.get("/courses", listAllCourses);
router.patch("/courses/:id/publish", toggleCoursePublish);
router.get("/reviews", listAllReviews);
router.delete("/reviews/:id", deleteReview);

export default router;
