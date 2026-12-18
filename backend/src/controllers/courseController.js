import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

export async function listCourses(req, res) {
  const { search = "", category = "", level = "" } = req.query;
  const filter = { published: true };
  if (category && category !== "All") filter.category = category;
  if (level && level !== "All") filter.level = level;
  if (search) filter.$or = [
    { title: { $regex: search, $options: "i" } },
    { subtitle: { $regex: search, $options: "i" } },
    { instructorName: { $regex: search, $options: "i" } }
  ];
  const courses = await Course.find(filter).populate("instructor", "name").sort({ createdAt: -1 });
  res.json({ courses });
}

export async function getCourse(req, res) {
  const course = await Course.findById(req.params.id).populate("instructor", "name bio");
  if (!course || !course.published) return res.status(404).json({ message: "Course not found." });
  res.json({ course });
}

export async function createCourse(req, res) {
  const payload = { ...req.body, instructor: req.user._id, instructorName: req.user.name };
  const course = await Course.create(payload);
  res.status(201).json({ course });
}

export async function updateCourse(req, res) {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });
  if (String(course.instructor) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ message: "Not your course." });
  Object.assign(course, req.body);
  await course.save();
  res.json({ course });
}

export async function deleteCourse(req, res) {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });
  if (String(course.instructor) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ message: "Not your course." });
  await Promise.all([course.deleteOne(), Enrollment.deleteMany({ course: course._id })]);
  res.json({ message: "Course deleted." });
}
