# LearnSphere — Full-Stack E-learning Platform

A Udemy/Coursera-inspired learning marketplace built with **Next.js (App Router, JavaScript), Tailwind CSS, Node.js, Express, and MongoDB**.

## Features
- **Course Marketplace & Discovery**: Search by keyword/instructor, filter by category & level, and sort by newest, popularity, rating, or price.
- **Course Detail & Preview**: Curriculum breakdown, free lesson preview modal (video & article), simulated demo checkout for paid courses, wishlist toggle, and student reviews.
- **Learning Player (`/learn/[id]`)**: Supports HTML5 MP4/WebM video, YouTube & Vimeo embeds, reading/article lessons, interactive graded quizzes with explanations, downloadable resources, resume-where-you-left-off tracking, and lesson Q&A discussions.
- **Completion Certificates (`/certificates/[id]`)**: Auto-generated verifiable Certificate of Completion with print/PDF export when 100% of lessons are finished.
- **Student Dashboard (`/dashboard`) & Wishlist (`/wishlist`)**: Filter enrolled courses (`All`, `In progress`, `Completed`), resume learning, and manage saved courses.
- **Instructor Studio (`/teach`)**: Analytics overview, course & curriculum builder (sections, video/article/quiz lessons, preview flags, publish/unpublish, edit, and delete).
- **Admin Moderation Console (`/admin`)**: Platform metrics, course publish moderation, user role management, and review moderation.
- **Profile & Security (`/profile`)**: Update name, bio, avatar URL, and password.
- **Authentication & Demo Quick-Login**: JWT auth with reactive Navbar state and one-click demo sign-in buttons on `/login`.

> Enrollment uses simulated demo checkout for paid courses (`Demo Mode`); no real payment is collected.

## Project structure
```text
learnsphere-elearning-platform/
├── frontend/                 # Next.js App Router + Tailwind CSS
└── backend/                  # Express REST API + Mongoose + Node tests
```

## Requirements
- Node.js 20+
- npm
- MongoDB (local MongoDB or MongoDB Atlas)

## 1. Run the backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```
Backend runs at `http://localhost:5000`.

Update `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/learnsphere
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

## 2. Run the frontend
Open a second terminal:
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```
Open `http://localhost:3000`.

Set `NEXT_PUBLIC_API_URL=http://localhost:5000/api` in `frontend/.env.local`.

## Demo accounts
After running `npm run seed`:
- Student: `student@learnsphere.dev` / `Learn123!`
- Instructor: `instructor@learnsphere.dev` / `Learn123!`
- Admin: `admin@learnsphere.dev` / `Learn123!`

## Main API routes
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Logged in | Current user |
| PUT | `/api/auth/profile` | Logged in | Update profile & bio |
| PUT | `/api/auth/password` | Logged in | Change password |
| GET | `/api/courses` | Public | List/search/filter/sort courses |
| GET | `/api/courses/:id` | Public | Course details |
| GET | `/api/courses/instructor/my` | Instructor/Admin | Instructor courses & stats |
| GET | `/api/courses/:id/manage` | Owner/Admin | Load course (including drafts) for editing |
| POST | `/api/courses` | Instructor/Admin | Create course |
| PUT | `/api/courses/:id` | Owner/Admin | Update course |
| DELETE | `/api/courses/:id` | Owner/Admin | Delete course |
| POST | `/api/enrollments/:courseId` | Logged in | Enroll (demo/free) |
| GET | `/api/enrollments/my` | Logged in | My enrolled courses |
| PATCH | `/api/enrollments/:courseId/progress` | Logged in | Toggle lesson completion & last watched |
| POST | `/api/enrollments/:courseId/quiz` | Logged in | Submit & grade lesson quiz |
| GET | `/api/enrollments/:courseId/certificate` | Logged in | Get completion certificate |
| GET | `/api/enrollments/certificates/verify/:certificateId` | Public | Verify certificate ID |
| GET | `/api/wishlist` | Logged in | Get wishlist |
| POST | `/api/wishlist/:courseId` | Logged in | Toggle wishlist item |
| GET | `/api/reviews/:courseId` | Public | List course reviews |
| POST | `/api/reviews/:courseId` | Enrolled | Submit/update course review |
| GET | `/api/questions/:courseId` | Public | List course Q&A discussions |
| POST | `/api/questions/:courseId` | Enrolled/Instructor | Ask a question |
| POST | `/api/questions/:questionId/answers` | Enrolled/Instructor | Reply to a question |
| PATCH | `/api/questions/:questionId/resolve` | Author/Instructor/Admin | Toggle resolved status |
| GET | `/api/admin/overview` | Admin | Platform metrics & recent data |
| GET/PATCH/DELETE | `/api/admin/users...` | Admin | Manage users & roles |
| GET/PATCH | `/api/admin/courses...` | Admin | Moderate & publish/unpublish courses |
| GET/DELETE | `/api/admin/reviews...` | Admin | Moderate reviews |
| GET | `/api/health` | Public | Health check |

## Local verification
```bash
# Backend tests
cd backend
npm test

# Frontend production build
cd frontend
npm run build
```
