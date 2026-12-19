import mongoose from "mongoose";

const quizScoreSchema = new mongoose.Schema({
  lessonId: { type: String, required: true },
  score: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 1 },
  passed: { type: Boolean, default: false },
  attemptedAt: { type: Date, default: Date.now }
}, { _id: false });

const enrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  completedLessons: [{ type: String }],
  lastWatchedLesson: { type: String, default: "" },
  quizScores: [quizScoreSchema],
  progress: { type: Number, default: 0, min: 0, max: 100 },
  enrolledAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null },
  certificateId: { type: String, default: "" }
}, { timestamps: true });

enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
export default mongoose.model("Enrollment", enrollmentSchema);
