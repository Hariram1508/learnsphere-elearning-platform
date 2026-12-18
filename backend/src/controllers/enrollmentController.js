import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

export async function enroll(req, res) {
  const course = await Course.findById(req.params.courseId);
  if (!course || !course.published) return res.status(404).json({ message: "Course not found." });
  const existing = await Enrollment.findOne({ student: req.user._id, course: course._id });
  if (existing) return res.json({ enrollment: existing, message: "You are already enrolled." });
  const enrollment = await Enrollment.create({ student: req.user._id, course: course._id });
  await Course.updateOne({ _id: course._id }, { $inc: { studentsCount: 1 } });
  res.status(201).json({ enrollment, message: "You are enrolled! Happy learning." });
}
export async function myEnrollments(req, res) {
  const enrollments = await Enrollment.find({ student: req.user._id }).populate("course").sort({ updatedAt: -1 });
  res.json({ enrollments });
}
export async function updateProgress(req, res) {
  const { lessonId } = req.body;
  if (!lessonId) return res.status(400).json({ message: "lessonId is required." });
  const enrollment = await Enrollment.findOne({ student: req.user._id, course: req.params.courseId });
  if (!enrollment) return res.status(404).json({ message: "You are not enrolled in this course." });
  const course = await Course.findById(req.params.courseId);
  if (!course) return res.status(404).json({ message: "Course not found." });
  const ids = course.sections.flatMap(s => s.lessons.map(l => String(l._id)));
  if (!ids.includes(String(lessonId))) return res.status(400).json({ message: "Lesson does not belong to this course." });
  if (!enrollment.completedLessons.map(String).includes(String(lessonId))) enrollment.completedLessons.push(lessonId);
  enrollment.progress = ids.length ? Math.min(100, Math.round(enrollment.completedLessons.length / ids.length * 100)) : 0;
  if (enrollment.progress === 100) enrollment.completedAt = new Date();
  await enrollment.save();
  res.json({ enrollment });
}
