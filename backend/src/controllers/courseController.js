import mongoose from "mongoose";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Review from "../models/Review.js";
import Question from "../models/Question.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

const EDITABLE_FIELDS = [
  "title",
  "subtitle",
  "description",
  "category",
  "level",
  "price",
  "thumbnail",
  "language",
  "whatYouWillLearn",
  "requirements",
  "sections",
  "published"
];

function pickCourseFields(body) {
  const payload = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) payload[field] = body[field];
  }
  return payload;
}

export const listCourses = asyncHandler(async (req, res) => {
  const { search = "", category = "", level = "", sort = "newest", page = "1", limit = "50" } = req.query;
  const filter = { published: true };
  if (category && category !== "All") filter.category = category;
  if (level && level !== "All") filter.level = level;
  if (search.trim()) {
    const q = search.trim();
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { subtitle: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
      { instructorName: { $regex: q, $options: "i" } }
    ];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    popular: { studentsCount: -1, rating: -1 },
    rating: { rating: -1, ratingCount: -1 },
    "price-asc": { price: 1, createdAt: -1 },
    "price-desc": { price: -1, createdAt: -1 }
  };
  const sortOrder = sortMap[sort] || sortMap.newest;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const [courses, total] = await Promise.all([
    Course.find(filter)
      .populate("instructor", "name")
      .sort(sortOrder)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Course.countDocuments(filter)
  ]);

  res.json({
    courses,
    total,
    page: pageNum,
    totalPages: Math.max(1, Math.ceil(total / limitNum))
  });
});

export const getCourse = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Course not found." });
  }
  const course = await Course.findById(req.params.id).populate("instructor", "name bio avatar");
  if (!course || !course.published) {
    return res.status(404).json({ message: "Course not found." });
  }
  res.json({ course });
});

export const myInstructorCourses = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { instructor: req.user._id };
  const courses = await Course.find(filter).sort({ updatedAt: -1 });
  const totalStudents = courses.reduce((sum, c) => sum + (c.studentsCount || 0), 0);
  const totalReviews = courses.reduce((sum, c) => sum + (c.ratingCount || 0), 0);
  const rated = courses.filter((c) => (c.ratingCount || 0) > 0);
  const averageRating = rated.length
    ? Number((rated.reduce((sum, c) => sum + c.rating, 0) / rated.length).toFixed(2))
    : 0;
  const estimatedRevenue = courses.reduce((sum, c) => sum + (c.price || 0) * (c.studentsCount || 0), 0);

  res.json({
    courses,
    stats: {
      totalCourses: courses.length,
      publishedCourses: courses.filter((c) => c.published).length,
      totalStudents,
      totalReviews,
      averageRating,
      estimatedRevenue
    }
  });
});

export const getCourseForManage = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Course not found." });
  }
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });
  if (String(course.instructor) !== String(req.user._id) && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not your course." });
  }
  res.json({ course });
});

export const createCourse = asyncHandler(async (req, res) => {
  const fields = pickCourseFields(req.body);
  if (!fields.title?.trim() || !fields.description?.trim() || !fields.category?.trim()) {
    return res.status(400).json({ message: "Title, description, and category are required." });
  }
  const course = await Course.create({
    ...fields,
    instructor: req.user._id,
    instructorName: req.user.name
  });
  res.status(201).json({ course });
});

export const updateCourse = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Course not found." });
  }
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });
  if (String(course.instructor) !== String(req.user._id) && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not your course." });
  }
  const updates = pickCourseFields(req.body);
  Object.assign(course, updates);
  await course.save();
  res.json({ course });
});

export const deleteCourse = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Course not found." });
  }
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });
  if (String(course.instructor) !== String(req.user._id) && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not your course." });
  }
  await Promise.all([
    course.deleteOne(),
    Enrollment.deleteMany({ course: course._id }),
    Review.deleteMany({ course: course._id }),
    Question.deleteMany({ course: course._id }),
    User.updateMany({ wishlist: course._id }, { $pull: { wishlist: course._id } })
  ]);
  res.json({ message: "Course deleted." });
});
