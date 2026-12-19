import mongoose from "mongoose";

const quizQuestionSchema = new mongoose.Schema({
  question: { type: String, required: true, trim: true },
  options: [{ type: String, required: true }],
  correctIndex: { type: Number, required: true, min: 0 },
  explanation: { type: String, default: "" }
});

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  url: { type: String, required: true, trim: true }
});

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  duration: { type: String, default: "08:00" },
  contentType: { type: String, enum: ["video", "article", "quiz"], default: "video" },
  videoUrl: { type: String, default: "" },
  articleContent: { type: String, default: "" },
  resources: [resourceSchema],
  quiz: [quizQuestionSchema],
  isPreview: { type: Boolean, default: false }
});

const sectionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  lessons: [lessonSchema]
});

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 140 },
  subtitle: { type: String, default: "", trim: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  level: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Beginner" },
  price: { type: Number, min: 0, default: 0 },
  thumbnail: { type: String, default: "" },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  instructorName: { type: String, default: "" },
  language: { type: String, default: "English" },
  whatYouWillLearn: [{ type: String }],
  requirements: [{ type: String }],
  sections: [sectionSchema],
  published: { type: Boolean, default: true },
  rating: { type: Number, default: 4.8 },
  ratingCount: { type: Number, default: 0 },
  studentsCount: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model("Course", courseSchema);
