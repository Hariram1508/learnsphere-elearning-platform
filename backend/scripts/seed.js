import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import User from "../src/models/User.js";
import Course from "../src/models/Course.js";
import Enrollment from "../src/models/Enrollment.js";
import Review from "../src/models/Review.js";
import Question from "../src/models/Question.js";

await connectDB();
await Promise.all([
  Course.deleteMany({}),
  Enrollment.deleteMany({}),
  Review.deleteMany({}),
  Question.deleteMany({})
]);

const demoUsers = [
  {
    name: "Alex Morgan",
    email: "student@learnsphere.dev",
    password: "Learn123!",
    role: "student",
    bio: "Lifelong learner exploring web development and product design."
  },
  {
    name: "Sarah Johnson",
    email: "instructor@learnsphere.dev",
    password: "Learn123!",
    role: "instructor",
    bio: "Senior software engineer and educator with 10+ years of teaching modern web technologies."
  },
  {
    name: "LearnSphere Admin",
    email: "admin@learnsphere.dev",
    password: "Learn123!",
    role: "admin",
    bio: "Platform administrator keeping LearnSphere helpful and welcoming."
  }
];

const users = {};
for (const item of demoUsers) {
  let user = await User.findOne({ email: item.email });
  if (!user) {
    user = await User.create(item);
  } else {
    user.name = item.name;
    user.role = item.role;
    user.bio = item.bio;
    user.password = item.password;
    await user.save();
  }
  users[item.role] = user;
}

const sampleVideo = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

const samples = [
  {
    title: "The Complete JavaScript Bootcamp",
    subtitle: "Build real-world apps with modern JavaScript ES6+, async APIs, and DOM mastery",
    description:
      "Go from JavaScript fundamentals to confident application development. Learn through practical examples, interactive quizzes, and guided mini-projects designed for modern web engineering.",
    category: "Development",
    level: "Beginner",
    price: 0,
    rating: 4.9,
    ratingCount: 1,
    studentsCount: 1,
    thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900",
    whatYouWillLearn: [
      "Master modern ES6+ syntax, closures, and modules",
      "Work confidently with Fetch APIs, Promises, and async/await",
      "Build interactive browser apps with clean DOM manipulation",
      "Debug and structure scalable JavaScript code"
    ],
    requirements: ["A computer with any modern browser", "No prior programming experience required"],
    sections: [
      {
        title: "Getting Started with Modern JS",
        lessons: [
          {
            title: "Welcome to the Bootcamp",
            duration: "04:20",
            contentType: "video",
            videoUrl: sampleVideo,
            articleContent: "Welcome! In this course we cover variables, functions, asynchronous JavaScript, and building real browser projects.",
            isPreview: true,
            resources: [{ title: "MDN JavaScript Guide", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide" }]
          },
          {
            title: "Variables, Scope & Closures Explained",
            duration: "10:15",
            contentType: "article",
            articleContent:
              "Understanding let, const, lexical scope, and closures is one of the highest-leverage skills in JavaScript.\n\n1. Use `const` by default and `let` when a binding must be reassigned.\n2. Block scope keeps variables contained inside `{ ... }` blocks.\n3. A closure occurs when an inner function remembers variables from its outer lexical scope even after the outer function has returned.",
            isPreview: true
          }
        ]
      },
      {
        title: "Async JavaScript & Knowledge Check",
        lessons: [
          {
            title: "Promises and Async/Await in Practice",
            duration: "14:30",
            contentType: "video",
            videoUrl: sampleVideo,
            articleContent: "Learn how to fetch APIs cleanly using async/await with proper try/catch error handling."
          },
          {
            title: "JavaScript Core Quiz",
            duration: "05:00",
            contentType: "quiz",
            quiz: [
              {
                question: "Which keyword declares a block-scoped variable that cannot be reassigned?",
                options: ["var", "let", "const", "static"],
                correctIndex: 2,
                explanation: "`const` creates a block-scoped constant reference that cannot be reassigned."
              },
              {
                question: "What does an `async` function always return?",
                options: ["A synchronous value", "A Promise", "An Array", "Undefined"],
                correctIndex: 1,
                explanation: "Every `async` function wraps its return value in a Promise."
              },
              {
                question: "Which method converts a JSON string into a JavaScript object?",
                options: ["JSON.stringify()", "JSON.parse()", "Object.fromJSON()", "JSON.decode()"],
                correctIndex: 1,
                explanation: "`JSON.parse()` parses a JSON string into a native JavaScript value or object."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    title: "UI/UX Design Masterclass",
    subtitle: "Design delightful digital products from wireframes to polished design systems",
    description:
      "Learn user research, information architecture, wireframing, typography, color contrast, prototyping, and how to communicate design decisions clearly to engineering teams.",
    category: "Design",
    level: "Intermediate",
    price: 499,
    rating: 4.8,
    ratingCount: 0,
    studentsCount: 0,
    thumbnail: "https://images.unsplash.com/photo-1558655146-d09347e92766?w=900",
    whatYouWillLearn: [
      "Create clear user flows and low-fidelity wireframes",
      "Build reusable component tokens and design systems",
      "Apply visual hierarchy, spacing, and accessible typography"
    ],
    requirements: ["No prior design experience required", "Free Figma account recommended"],
    sections: [
      {
        title: "Design Foundations",
        lessons: [
          {
            title: "Welcome and Course Roadmap",
            duration: "05:00",
            contentType: "video",
            videoUrl: sampleVideo,
            isPreview: true
          },
          {
            title: "Visual Hierarchy & 8pt Grid Systems",
            duration: "11:40",
            contentType: "article",
            articleContent:
              "Great interfaces feel effortless because spacing, contrast, and alignment follow a consistent rhythm.\n\nUse an 8px spacing scale (8, 16, 24, 32, 48, 64) to keep cards, forms, and grids harmonious across desktop and mobile."
          },
          {
            title: "UX Principles Check",
            duration: "04:00",
            contentType: "quiz",
            quiz: [
              {
                question: "Why do designers use an 8pt spacing scale?",
                options: [
                  "To restrict creativity",
                  "To maintain consistent visual rhythm across screen sizes",
                  "Because browsers only render multiples of 8"
                ],
                correctIndex: 1,
                explanation: "An 8pt grid creates predictable alignment and scales cleanly across common screen resolutions."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    title: "Data Analytics with Python",
    subtitle: "Turn raw datasets into clear, actionable visual insights",
    description:
      "Explore Python fundamentals, data cleaning, exploratory data analysis, and compelling data storytelling using practical datasets.",
    category: "Data Science",
    level: "Intermediate",
    price: 799,
    rating: 4.9,
    ratingCount: 0,
    studentsCount: 0,
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900",
    whatYouWillLearn: [
      "Clean and transform messy CSV and JSON datasets",
      "Compute summary statistics and detect outliers",
      "Present clear visual insights to stakeholders"
    ],
    requirements: ["Basic computer skills"],
    sections: [
      {
        title: "Python for Data Analysis",
        lessons: [
          {
            title: "Course Introduction & Toolkit",
            duration: "03:50",
            contentType: "video",
            videoUrl: sampleVideo,
            isPreview: true
          },
          {
            title: "Cleaning Missing Values & Duplicates",
            duration: "14:00",
            contentType: "article",
            articleContent:
              "Real-world datasets almost always contain missing values, inconsistent casing, and duplicate rows.\n\nAlways inspect distributions before deciding whether to drop, impute with median/mean, or flag missing categories."
          }
        ]
      }
    ]
  },
  {
    title: "Productivity & Project Management",
    subtitle: "Plan better, collaborate smarter, and deliver projects on time",
    description:
      "Build practical workflows for scoping projects, prioritizing backlogs, running crisp standups, and reflecting on team outcomes.",
    category: "Business",
    level: "Beginner",
    price: 0,
    rating: 4.7,
    ratingCount: 0,
    studentsCount: 0,
    thumbnail: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900",
    whatYouWillLearn: [
      "Create clear project scopes and milestone roadmaps",
      "Prioritize tasks using impact vs effort matrices",
      "Run effective async and live team check-ins"
    ],
    requirements: ["A willingness to learn"],
    sections: [
      {
        title: "Project Essentials",
        lessons: [
          {
            title: "Welcome & Mindset",
            duration: "04:00",
            contentType: "video",
            videoUrl: sampleVideo,
            isPreview: true
          },
          {
            title: "Scope, Milestones & Risk Buffers",
            duration: "09:20",
            contentType: "article",
            articleContent: "Break ambiguous goals into weekly shippable milestones and make dependencies visible early."
          }
        ]
      }
    ]
  },
  {
    title: "Full-Stack Next.js & MongoDB Mastery",
    subtitle: "Ship production web apps with Next.js App Router, REST APIs, and MongoDB",
    description:
      "Learn how to architect modern full-stack applications from database schema design and JWT authentication to responsive Tailwind UI components.",
    category: "Development",
    level: "Advanced",
    price: 999,
    rating: 4.9,
    ratingCount: 0,
    studentsCount: 0,
    thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=900",
    whatYouWillLearn: [
      "Design clean MongoDB schemas with Mongoose indexes",
      "Build secure JWT & role-based Express APIs",
      "Connect Next.js App Router pages cleanly to REST backends"
    ],
    requirements: ["Familiarity with JavaScript and basic React"],
    sections: [
      {
        title: "Architecture & Data Modeling",
        lessons: [
          {
            title: "Full-Stack Blueprint Overview",
            duration: "06:45",
            contentType: "video",
            videoUrl: sampleVideo,
            isPreview: true
          },
          {
            title: "Securing Express APIs",
            duration: "12:00",
            contentType: "article",
            articleContent: "Validate inputs, whitelist updatable fields, rate-limit APIs, and use bcrypt + short-lived tokens."
          }
        ]
      }
    ]
  },
  {
    title: "Digital Marketing & Growth Strategy",
    subtitle: "Attract, convert, and retain customers with measurable campaigns",
    description:
      "Understand positioning, content funnels, SEO essentials, and conversion analytics to grow any product or personal brand.",
    category: "Marketing",
    level: "Beginner",
    price: 0,
    rating: 4.8,
    ratingCount: 0,
    studentsCount: 0,
    thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900",
    whatYouWillLearn: [
      "Craft compelling value propositions and landing page copy",
      "Design sustainable SEO and content marketing funnels",
      "Measure acquisition and retention metrics accurately"
    ],
    requirements: ["No prior marketing experience needed"],
    sections: [
      {
        title: "Growth Fundamentals",
        lessons: [
          {
            title: "Understanding Your Audience",
            duration: "05:30",
            contentType: "video",
            videoUrl: sampleVideo,
            isPreview: true
          },
          {
            title: "Conversion Metrics Basics",
            duration: "08:15",
            contentType: "article",
            articleContent: "Track activation, retention, and referral loops rather than vanity impressions alone."
          }
        ]
      }
    ]
  }
];

const createdCourses = [];
for (const item of samples) {
  const course = await Course.create({
    ...item,
    instructor: users.instructor._id,
    instructorName: users.instructor.name
  });
  createdCourses.push(course);
}

// Pre-enroll demo student in the first course with 1 lesson completed + 1 review + 1 Q&A
const firstCourse = createdCourses[0];
const firstLessonId = String(firstCourse.sections[0].lessons[0]._id);

await Enrollment.create({
  student: users.student._id,
  course: firstCourse._id,
  completedLessons: [firstLessonId],
  lastWatchedLesson: firstLessonId,
  progress: 25
});

await Review.create({
  course: firstCourse._id,
  student: users.student._id,
  studentName: users.student.name,
  rating: 5,
  comment: "Super clear explanations and helpful quizzes! Great starting point for JavaScript."
});

await Question.create({
  course: firstCourse._id,
  lessonId: firstLessonId,
  author: users.student._id,
  authorName: users.student.name,
  authorRole: "student",
  title: "When should I prefer const over let?",
  body: "I noticed the article recommends const by default. Is there any performance difference or is it mainly about code clarity?",
  answers: [
    {
      author: users.instructor._id,
      authorName: users.instructor.name,
      authorRole: "instructor",
      body: "Great question! It's mainly about clarity and preventing accidental reassignment. Use const unless you know the variable needs to be reassigned (like a loop counter).",
      isInstructorAnswer: true
    }
  ],
  resolved: true
});

console.log("Seed complete. Demo users, courses, enrollment, review, and Q&A are ready.");
await mongoose.disconnect();
