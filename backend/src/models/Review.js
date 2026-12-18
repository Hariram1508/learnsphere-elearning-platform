import mongoose from "mongoose";
const schema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  studentName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, trim: true, maxlength: 1000, default: "" }
}, { timestamps: true });
schema.index({ course: 1, student: 1 }, { unique: true });
export default mongoose.model("Review", schema);
