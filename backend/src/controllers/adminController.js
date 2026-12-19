import mongoose from "mongoose";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Review from "../models/Review.js";
import Question from "../models/Question.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getOverview = asyncHandler(async (_req, res) => {
  const [totalUsers, totalCourses, publishedCourses, totalEnrollments, totalReviews, recentUsers, courses] =
    await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Course.countDocuments({ published: true }),
      Enrollment.countDocuments(),
      Review.countDocuments(),
      User.find().select("name email role createdAt").sort({ createdAt: -1 }).limit(8),
      Course.find().sort({ createdAt: -1 }).limit(20)
    ]);

  res.json({
    stats: {
      totalUsers,
      totalCourses,
      publishedCourses,
      draftCourses: totalCourses - publishedCourses,
      totalEnrollments,
      totalReviews
    },
    recentUsers,
    courses
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { search = "", role = "" } = req.query;
  const filter = {};
  if (role && role !== "All") filter.role = role;
  if (search.trim()) {
    const q = search.trim();
    filter.$or = [{ name: { $regex: q, $options: "i" } }, { email: { $regex: q, $options: "i" } }];
  }
  const users = await User.find(filter).select("name email role bio createdAt").sort({ createdAt: -1 }).limit(100);
  res.json({ users });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "User not found." });
  }
  const { role } = req.body;
  if (!["student", "instructor", "admin"].includes(role)) {
    return res.status(400).json({ message: "Invalid role." });
  }
  if (String(req.params.id) === String(req.user._id)) {
    return res.status(400).json({ message: "You cannot change your own role here." });
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, select: "name email role createdAt" }
  );
  if (!user) return res.status(404).json({ message: "User not found." });
  res.json({ user, message: "User role updated." });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "User not found." });
  }
  if (String(req.params.id) === String(req.user._id)) {
    return res.status(400).json({ message: "You cannot delete your own account." });
  }
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found." });

  await Promise.all([
    user.deleteOne(),
    Enrollment.deleteMany({ student: user._id }),
    Review.deleteMany({ student: user._id }),
    Question.deleteMany({ author: user._id })
  ]);
  res.json({ message: "User deleted." });
});

export const listAllCourses = asyncHandler(async (_req, res) => {
  const courses = await Course.find().populate("instructor", "name email").sort({ createdAt: -1 });
  res.json({ courses });
});

export const toggleCoursePublish = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Course not found." });
  }
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });
  course.published = !course.published;
  await course.save();
  res.json({ course, message: course.published ? "Course published." : "Course unpublished." });
});

export const listAllReviews = asyncHandler(async (_req, res) => {
  const reviews = await Review.find().populate("course", "title").sort({ createdAt: -1 }).limit(100);
  res.json({ reviews });
});

export const deleteReview = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Review not found." });
  }
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: "Review not found." });
  const courseId = review.course;
  await review.deleteOne();

  const [stats] = await Review.aggregate([
    { $match: { course: courseId } },
    { $group: { _id: "$course", average: { $avg: "$rating" }, count: { $sum: 1 } } }
  ]);
  await Course.updateOne(
    { _id: courseId },
    { rating: stats?.average ? Number(stats.average.toFixed(1)) : 0, ratingCount: stats?.count || 0 }
  );

  res.json({ message: "Review removed." });
});
