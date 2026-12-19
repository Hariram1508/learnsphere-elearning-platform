import mongoose from "mongoose";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import asyncHandler from "../utils/asyncHandler.js";

function allLessonIds(course) {
  return (course.sections || []).flatMap((s) => (s.lessons || []).map((l) => String(l._id)));
}

function generateCertificateId(enrollmentId) {
  const suffix = String(enrollmentId).slice(-6).toUpperCase();
  const stamp = Date.now().toString(36).toUpperCase();
  return `LS-${suffix}-${stamp}`;
}

export const enroll = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.courseId)) {
    return res.status(404).json({ message: "Course not found." });
  }
  const course = await Course.findById(req.params.courseId);
  if (!course || !course.published) return res.status(404).json({ message: "Course not found." });

  const existing = await Enrollment.findOne({ student: req.user._id, course: course._id });
  if (existing) return res.json({ enrollment: existing, message: "You are already enrolled." });

  const firstLesson = course.sections?.[0]?.lessons?.[0]?._id ? String(course.sections[0].lessons[0]._id) : "";
  const enrollment = await Enrollment.create({
    student: req.user._id,
    course: course._id,
    lastWatchedLesson: firstLesson
  });
  await Course.updateOne({ _id: course._id }, { $inc: { studentsCount: 1 } });
  res.status(201).json({ enrollment, message: "You are enrolled! Happy learning." });
});

export const myEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate("course")
    .sort({ updatedAt: -1 });
  res.json({ enrollments: enrollments.filter((e) => Boolean(e.course)) });
});

export const updateProgress = asyncHandler(async (req, res) => {
  const { lessonId, completed = true, setLastWatched = true } = req.body;
  if (!lessonId) return res.status(400).json({ message: "lessonId is required." });
  if (!mongoose.isValidObjectId(req.params.courseId)) {
    return res.status(404).json({ message: "Course not found." });
  }

  const [enrollment, course] = await Promise.all([
    Enrollment.findOne({ student: req.user._id, course: req.params.courseId }),
    Course.findById(req.params.courseId)
  ]);
  if (!enrollment) return res.status(404).json({ message: "You are not enrolled in this course." });
  if (!course) return res.status(404).json({ message: "Course not found." });

  const ids = allLessonIds(course);
  const lid = String(lessonId);
  if (!ids.includes(lid)) return res.status(400).json({ message: "Lesson does not belong to this course." });

  const currentSet = new Set(enrollment.completedLessons.map(String));
  if (completed) {
    currentSet.add(lid);
  } else {
    currentSet.delete(lid);
  }
  enrollment.completedLessons = Array.from(currentSet).filter((id) => ids.includes(id));

  if (setLastWatched) {
    enrollment.lastWatchedLesson = lid;
  }

  enrollment.progress = ids.length
    ? Math.min(100, Math.round((enrollment.completedLessons.length / ids.length) * 100))
    : 0;

  if (enrollment.progress === 100) {
    if (!enrollment.completedAt) enrollment.completedAt = new Date();
    if (!enrollment.certificateId) enrollment.certificateId = generateCertificateId(enrollment._id);
  } else {
    enrollment.completedAt = null;
  }

  await enrollment.save();
  res.json({ enrollment });
});

export const submitQuiz = asyncHandler(async (req, res) => {
  const { lessonId, answers } = req.body;
  if (!lessonId || !Array.isArray(answers)) {
    return res.status(400).json({ message: "lessonId and answers array are required." });
  }
  if (!mongoose.isValidObjectId(req.params.courseId)) {
    return res.status(404).json({ message: "Course not found." });
  }

  const [enrollment, course] = await Promise.all([
    Enrollment.findOne({ student: req.user._id, course: req.params.courseId }),
    Course.findById(req.params.courseId)
  ]);
  if (!enrollment) return res.status(404).json({ message: "You are not enrolled in this course." });
  if (!course) return res.status(404).json({ message: "Course not found." });

  const lessons = (course.sections || []).flatMap((s) => s.lessons || []);
  const lesson = lessons.find((l) => String(l._id) === String(lessonId));
  if (!lesson) return res.status(404).json({ message: "Lesson not found in this course." });
  if (!lesson.quiz || lesson.quiz.length === 0) {
    return res.status(400).json({ message: "This lesson does not have a quiz." });
  }

  let score = 0;
  const results = lesson.quiz.map((q, idx) => {
    const selected = Number(answers[idx]);
    const isCorrect = selected === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      question: q.question,
      selectedIndex: Number.isNaN(selected) ? -1 : selected,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation || ""
    };
  });

  const total = lesson.quiz.length;
  const passed = score / total >= 0.6;
  const lid = String(lesson._id);

  const existingIdx = enrollment.quizScores.findIndex((q) => q.lessonId === lid);
  const entry = { lessonId: lid, score, total, passed, attemptedAt: new Date() };
  if (existingIdx >= 0) {
    enrollment.quizScores[existingIdx] = entry;
  } else {
    enrollment.quizScores.push(entry);
  }

  enrollment.lastWatchedLesson = lid;
  if (passed && !enrollment.completedLessons.map(String).includes(lid)) {
    enrollment.completedLessons.push(lid);
  }

  const ids = allLessonIds(course);
  enrollment.progress = ids.length
    ? Math.min(100, Math.round((enrollment.completedLessons.length / ids.length) * 100))
    : 0;

  if (enrollment.progress === 100) {
    if (!enrollment.completedAt) enrollment.completedAt = new Date();
    if (!enrollment.certificateId) enrollment.certificateId = generateCertificateId(enrollment._id);
  }

  await enrollment.save();
  res.json({
    score,
    total,
    percentage: Math.round((score / total) * 100),
    passed,
    results,
    enrollment
  });
});

export const getCertificate = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.courseId)) {
    return res.status(404).json({ message: "Course not found." });
  }
  const enrollment = await Enrollment.findOne({ student: req.user._id, course: req.params.courseId })
    .populate("course")
    .populate("student", "name email");
  if (!enrollment || !enrollment.course) {
    return res.status(404).json({ message: "Enrollment not found." });
  }
  if (enrollment.progress < 100) {
    return res.status(400).json({ message: "Complete all lessons to unlock your certificate." });
  }
  if (!enrollment.certificateId) {
    enrollment.certificateId = generateCertificateId(enrollment._id);
    if (!enrollment.completedAt) enrollment.completedAt = new Date();
    await enrollment.save();
  }

  const totalLessons = allLessonIds(enrollment.course).length;
  res.json({
    certificate: {
      certificateId: enrollment.certificateId,
      studentName: enrollment.student?.name || req.user.name,
      courseTitle: enrollment.course.title,
      courseCategory: enrollment.course.category,
      courseLevel: enrollment.course.level,
      instructorName: enrollment.course.instructorName,
      totalLessons,
      completedAt: enrollment.completedAt || enrollment.updatedAt
    }
  });
});

export const verifyCertificate = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({ certificateId: req.params.certificateId })
    .populate("course", "title category level instructorName")
    .populate("student", "name");
  if (!enrollment || !enrollment.course) {
    return res.status(404).json({ message: "Certificate not found." });
  }
  res.json({
    valid: true,
    certificate: {
      certificateId: enrollment.certificateId,
      studentName: enrollment.student?.name || "LearnSphere Graduate",
      courseTitle: enrollment.course.title,
      courseCategory: enrollment.course.category,
      courseLevel: enrollment.course.level,
      instructorName: enrollment.course.instructorName,
      completedAt: enrollment.completedAt
    }
  });
});
