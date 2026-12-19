import { Router } from "express";
import { protect } from "../middleware/auth.js";
import {
  addAnswer,
  addReview,
  createQuestion,
  getWishlist,
  listQuestions,
  listReviews,
  toggleResolveQuestion,
  toggleWishlist
} from "../controllers/communityController.js";

const router = Router();
router.get("/wishlist", protect, getWishlist);
router.post("/wishlist/:courseId", protect, toggleWishlist);
router.get("/reviews/:courseId", listReviews);
router.post("/reviews/:courseId", protect, addReview);
router.get("/questions/:courseId", listQuestions);
router.post("/questions/:courseId", protect, createQuestion);
router.post("/questions/:questionId/answers", protect, addAnswer);
router.patch("/questions/:questionId/resolve", protect, toggleResolveQuestion);

export default router;
