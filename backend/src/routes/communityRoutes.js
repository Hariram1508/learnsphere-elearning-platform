import { Router } from "express";
import { protect, allowRoles } from "../middleware/auth.js";
import { addReview, getWishlist, listReviews, toggleWishlist } from "../controllers/communityController.js";
const router = Router();
router.get("/wishlist", protect, getWishlist);
router.post("/wishlist/:courseId", protect, allowRoles("student", "admin"), toggleWishlist);
router.get("/reviews/:courseId", listReviews);
router.post("/reviews/:courseId", protect, allowRoles("student", "admin"), addReview);
export default router;
