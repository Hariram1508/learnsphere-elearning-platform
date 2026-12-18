import User from "../models/User.js";
import Course from "../models/Course.js";
import Review from "../models/Review.js";
import Enrollment from "../models/Enrollment.js";

export async function getWishlist(req, res) {
  const user = await User.findById(req.user._id).populate("wishlist");
  res.json({ courses: user.wishlist || [] });
}
export async function toggleWishlist(req, res) {
  const course = await Course.findById(req.params.courseId);
  if (!course || !course.published) return res.status(404).json({ message: "Course not found." });
  const user = await User.findById(req.user._id);
  const exists = user.wishlist.some(id => String(id) === String(course._id));
  user.wishlist = exists ? user.wishlist.filter(id => String(id) !== String(course._id)) : [...user.wishlist, course._id];
  await user.save();
  res.json({ saved: !exists, message: exists ? "Removed from wishlist." : "Added to wishlist." });
}
export async function listReviews(req, res) {
  const reviews = await Review.find({ course: req.params.courseId }).sort({ createdAt: -1 }).limit(50);
  res.json({ reviews });
}
export async function addReview(req, res) {
  const rating = Number(req.body.rating);
  const comment = req.body.comment || "";
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ message: "Choose a rating from 1 to 5." });
  const course = await Course.findById(req.params.courseId);
  if (!course) return res.status(404).json({ message: "Course not found." });
  const enrolled = await Enrollment.exists({ student: req.user._id, course: course._id });
  if (!enrolled) return res.status(403).json({ message: "Enroll in this course before reviewing it." });
  const review = await Review.findOneAndUpdate(
    { course: course._id, student: req.user._id },
    { $set: { rating, comment, studentName: req.user.name } },
    { new: true, upsert: true, runValidators: true }
  );
  const [stats] = await Review.aggregate([{ $match: { course: course._id } }, { $group: { _id: "$course", average: { $avg: "$rating" }, count: { $sum: 1 } } }]);
  await Course.updateOne({ _id: course._id }, { rating: stats?.average || 0, ratingCount: stats?.count || 0 });
  res.status(201).json({ review, message: "Thanks for your feedback." });
}
