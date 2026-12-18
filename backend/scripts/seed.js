import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import User from "../src/models/User.js";
import Course from "../src/models/Course.js";

await connectDB();
await Course.deleteMany({});
const demoUsers = [
  { name: "Alex Morgan", email: "student@learnsphere.dev", password: "Learn123!", role: "student" },
  { name: "Sarah Johnson", email: "instructor@learnsphere.dev", password: "Learn123!", role: "instructor" },
  { name: "LearnSphere Admin", email: "admin@learnsphere.dev", password: "Learn123!", role: "admin" }
];
const users = {};
for (const item of demoUsers) {
  let user = await User.findOne({ email: item.email });
  if (!user) user = await User.create(item);
  else { user.name = item.name; user.role = item.role; user.password = item.password; await user.save(); }
  users[item.role] = user;
}
const samples = [
  {
    title: "The Complete JavaScript Bootcamp",
    subtitle: "Build real-world apps with modern JavaScript",
    description: "Go from JavaScript fundamentals to confident application development. Learn through practical examples, mini projects, and guided exercises.",
    category: "Development", level: "Beginner", price: 0,
    thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900",
    whatYouWillLearn: ["Understand modern JavaScript", "Work with APIs and async code", "Build interactive projects"],
    requirements: ["A computer and curiosity"],
    sections: [{ title: "Getting started", lessons: [{ title: "Welcome to the course", duration: "04:20", isPreview: true }, { title: "JavaScript essentials", duration: "12:10" }] }, { title: "Build your first app", lessons: [{ title: "DOM and events", duration: "16:30" }] }]
  },
  {
    title: "UI/UX Design Masterclass",
    subtitle: "Design delightful digital products from scratch",
    description: "Learn research, wireframing, visual systems, prototyping, and how to communicate design decisions with confidence.",
    category: "Design", level: "Intermediate", price: 0,
    thumbnail: "https://images.unsplash.com/photo-1558655146-d09347e92766?w=900",
    whatYouWillLearn: ["Create user flows and wireframes", "Build a design system", "Prototype product experiences"],
    requirements: ["No prior design experience required"],
    sections: [{ title: "Design foundations", lessons: [{ title: "Welcome and course map", duration: "05:00", isPreview: true }, { title: "Thinking in systems", duration: "11:40" }] }]
  },
  {
    title: "Data Analytics with Python",
    subtitle: "Turn raw data into clear, useful insights",
    description: "Explore Python, data cleaning, visualization, and storytelling with practical datasets and beginner-friendly projects.",
    category: "Data Science", level: "Intermediate", price: 0,
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900",
    whatYouWillLearn: ["Clean datasets with Python", "Explore data visually", "Present insights clearly"],
    requirements: ["Basic computer skills"],
    sections: [{ title: "Python for analysis", lessons: [{ title: "Course introduction", duration: "03:50", isPreview: true }, { title: "Working with data", duration: "14:00" }] }]
  },
  {
    title: "Productivity & Project Management",
    subtitle: "Plan better, collaborate smarter, deliver more",
    description: "Build practical workflows for planning projects, managing priorities, communicating progress, and reflecting on outcomes.",
    category: "Business", level: "Beginner", price: 0,
    thumbnail: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900",
    whatYouWillLearn: ["Create a project plan", "Manage priorities", "Run effective team check-ins"],
    requirements: ["A willingness to learn"],
    sections: [{ title: "Project essentials", lessons: [{ title: "Welcome", duration: "04:00", isPreview: true }, { title: "Scope and outcomes", duration: "09:20" }] }]
  }
];
for (const item of samples) await Course.create({ ...item, instructor: users.instructor._id, instructorName: users.instructor.name });
console.log("Seed complete. Demo users and courses are ready.");
await mongoose.disconnect();
