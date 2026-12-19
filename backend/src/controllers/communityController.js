import mongoose from "mongoose";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Review from "../models/Review.js";
import Enrollment from "../models/Enrollment.js";
import Question from "../models/Question.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate("wishlist");
  const courses = (user?.wishlist || []).filter((c) => c && c.published);
  res.json({ courses });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.courseId)) {
    return res.status(404).json({ message: "Course not found." });
  }
  const course = await Course.findById(req.params.courseId);
  if (!course || !course.published) return res.status(404).json({ message: "Course not found." });
  const user = await User.findById(req.user._id);
  const exists = user.wishlist.some((id) => String(id) === String(course._id));
  user.wishlist = exists
    ? user.wishlist.filter((id) => String(id) !== String(course._id))
    : [...user.wishlist, course._id];
  await user.save();
  res.json({ saved: !exists, message: exists ? "Removed from wishlist." : "Added to wishlist." });
});

export const listReviews = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.courseId)) {
    return res.json({ reviews: [] });
  }
  const reviews = await Review.find({ course: req.params.courseId }).sort({ createdAt: -1 }).limit(50);
  res.json({ reviews });
});

export const addReview = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.courseId)) {
    return res.status(404).json({ message: "Course not found." });
  }
  const rating = Number(req.body.rating);
  const comment = (req.body.comment || "").trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Choose a rating from 1 to 5." });
  }
  const course = await Course.findById(req.params.courseId);
  if (!course) return res.status(404).json({ message: "Course not found." });
  if (String(course.instructor) === String(req.user._id)) {
    return res.status(403).json({ message: "Instructors cannot review their own course." });
  }
  const enrolled = await Enrollment.exists({ student: req.user._id, course: course._id });
  if (!enrolled) return res.status(403).json({ message: "Enroll in this course before reviewing it." });

  const review = await Review.findOneAndUpdate(
    { course: course._id, student: req.user._id },
    { $set: { rating, comment, studentName: req.user.name } },
    { new: true, upsert: true, runValidators: true }
  );
  const [stats] = await Review.aggregate([
    { $match: { course: course._id } },
    { $group: { _id: "$course", average: { $avg: "$rating" }, count: { $sum: 1 } } }
  ]);
  await Course.updateOne(
    { _id: course._id },
    {
      rating: stats?.average ? Number(stats.average.toFixed(1)) : 0,
      ratingCount: stats?.count || 0
    }
  );
  res.status(201).json({ review, message: "Thanks for your feedback." });
});

export const listQuestions = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.courseId)) {
    return res.json({ questions: [] });
  }
  const filter = { course: req.params.courseId };
  if (req.query.lessonId) filter.lessonId = req.query.lessonId;
  const questions = await Question.find(filter).sort({ createdAt: -1 }).limit(50);
  res.json({ questions });
});

export const createQuestion = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.courseId)) {
    return res.status(404).json({ message: "Course not found." });
  }
  const { title, body, lessonId = "" } = req.body;
  if (!title?.trim() || !body?.trim()) {
    return res.status(400).json({ message: "Question title and details are required." });
  }
  const course = await Course.findById(req.params.courseId);
  if (!course) return res.status(404).json({ message: "Course not found." });

  const isInstructorOrAdmin = String(course.instructor) === String(req.user._id) || req.user.role === "admin";
  if (!isInstructorOrAdmin) {
    const enrolled = await Enrollment.exists({ student: req.user._id, course: course._id });
    if (!enrolled) return res.status(403).json({ message: "Enroll in this course to ask a question." });
  }

  const question = await Question.create({
    course: course._id,
    lessonId,
    author: req.user._id,
    authorName: req.user.name,
    authorRole: req.user.role,
    title: title.trim(),
    body: body.trim()
  });
  res.status(201).json({ question, message: "Question posted." });
});

export const addAnswer = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.questionId)) {
    return res.status(404).json({ message: "Question not found." });
  }
  const { body } = req.body;
  if (!body?.trim()) return res.status(400).json({ message: "Reply cannot be empty." });

  const question = await Question.findById(req.params.questionId);
  if (!question) return res.status(404).json({ message: "Question not found." });

  const course = await Course.findById(question.course);
  if (!course) return res.status(404).json({ message: "Course not found." });

  const isCourseInstructor = String(course.instructor) === String(req.user._id);
  const isAdmin = req.user.role === "admin";
  if (!isCourseInstructor && !isAdmin) {
    const enrolled = await Enrollment.exists({ student: req.user._id, course: course._id });
    if (!enrolled) return res.status(403).json({ message: "Enroll in this course to participate in Q&A." });
  }

  question.answers.push({
    author: req.user._id,
    authorName: req.user.name,
    authorRole: req.user.role,
    body: body.trim(),
    isInstructorAnswer: isCourseInstructor
  });
  await question.save();
  res.status(201).json({ question, message: "Reply posted." });
});

export const toggleResolveQuestion = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.questionId)) {
    return res.status(404).json({ message: "Question not found." });
  }
  const question = await Question.findById(req.params.questionId);
  if (!question) return res.status(404).json({ message: "Question not found." });
  const course = await Course.findById(question.course);

  const canResolve =
    String(question.author) === String(req.user._id) ||
    (course && String(course.instructor) === String(req.user._id)) ||
    req.user.role === "admin";
  if (!canResolve) return res.status(403).json({ message: "You cannot modify this question." });

  question.resolved = !question.resolved;
  await question.save();
  res.json({ question });
});
