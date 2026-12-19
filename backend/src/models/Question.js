import mongoose from "mongoose";

const answerSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  authorName: { type: String, required: true },
  authorRole: { type: String, default: "student" },
  body: { type: String, required: true, trim: true, maxlength: 2000 },
  isInstructorAnswer: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const questionSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  lessonId: { type: String, default: "" },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  authorName: { type: String, required: true },
  authorRole: { type: String, default: "student" },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  body: { type: String, required: true, trim: true, maxlength: 2000 },
  answers: [answerSchema],
  resolved: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model("Question", questionSchema);
