# LearnSphere — Full-Stack E-learning Platform

A Udemy/Coursera-inspired learning marketplace built with **Next.js (JavaScript), Tailwind CSS, Node.js, Express, and MongoDB**.

## Features
- Responsive course marketplace with search and category filters
- Course detail pages and student enrollment
- JWT authentication (register/login)
- Student dashboard with enrolled courses
- Lesson player layout and progress tracking API
- Instructor course creation API and starter dashboard page
- Role-based user model (`student`, `instructor`, `admin`)
- MongoDB models for users, courses, and enrollments
- Seed script with demo courses
- Modern light UI with reusable components

> This is a complete learning-project starter. Payments, real video hosting, email delivery, certificates, and production-grade admin moderation are intentionally left as integration milestones. Enrollment is free/demo mode; do not treat it as a payment system.

## Project structure
```text
learnsphere-elearning-platform/
├── frontend/                 # Next.js App Router + Tailwind
└── backend/                  # Express REST API + MongoDB
```

## Requirements
- Node.js 20+
- npm
- MongoDB Atlas account (or local MongoDB)
- Git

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
```
For MongoDB Atlas, replace `MONGODB_URI` with the Atlas connection string. Create a database user and allow your development IP in Atlas Network Access. URL-encode special characters in the database password.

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
After running the seed script:
- Student: `student@learnsphere.dev` / `Learn123!`
- Instructor: `instructor@learnsphere.dev` / `Learn123!`
- Admin: `admin@learnsphere.dev` / `Learn123!`

The seed script resets the demo course collection and upserts these demo users. Use only for local learning.

## Main API routes
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Logged in | Current user |
| GET | `/api/courses` | Public | List/search courses |
| GET | `/api/courses/:id` | Public | Course details |
| POST | `/api/courses` | Instructor/Admin | Create course |
| PUT | `/api/courses/:id` | Owner/Admin | Update course |
| DELETE | `/api/courses/:id` | Owner/Admin | Delete course |
| POST | `/api/enrollments/:courseId` | Student | Enroll (demo/free) |
| GET | `/api/enrollments/my` | Student | My courses |
| PATCH | `/api/enrollments/:courseId/progress` | Student | Update lesson progress |
| GET | `/api/health` | Public | Health check |

## GitHub
1. Create a new empty repository on GitHub named `learnsphere-elearning-platform`.
2. From the project root:
```bash
git init
git add .
git commit -m "Build LearnSphere e-learning platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/learnsphere-elearning-platform.git
git push -u origin main
```

## Deploy backend to Render
1. Push the project to GitHub.
2. In Render, create **New → Web Service** and select the repository.
3. Set **Root Directory** to `backend`.
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables:
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a long random secret
   - `CLIENT_URL` = your deployed Vercel URL (for example `https://your-app.vercel.app`)
   - `NODE_ENV` = `production`
7. Deploy and test `https://YOUR-API.onrender.com/api/health`.

## Deploy frontend to Vercel
1. Import the same GitHub repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. Add environment variable:
   - `NEXT_PUBLIC_API_URL` = `https://YOUR-API.onrender.com/api`
4. Deploy. If you change environment variables, redeploy.

## Important production checklist
- Use HTTPS and a strong unique `JWT_SECRET`.
- Configure MongoDB Atlas network access appropriately.
- Add payment provider integration before charging students.
- Store videos in a dedicated video hosting/storage service; do not upload large videos to MongoDB.
- Add rate limiting, request validation, logging, backups, and security review.
- For production auth, consider secure HttpOnly cookies and refresh-token rotation instead of localStorage.
- Replace demo course images and descriptions with assets you own or are licensed to use.

## Troubleshooting
- **MongoDB connection refused:** use MongoDB Atlas for cloud hosting; Render cannot access your computer's local MongoDB.
- **CORS error:** set backend `CLIENT_URL` to the exact Vercel origin, without a trailing slash.
- **Frontend cannot reach API:** check `NEXT_PUBLIC_API_URL`, ensure it ends in `/api`, and redeploy Vercel.
- **401 Unauthorized:** log in again; the demo frontend stores the access token in localStorage.
- **No courses shown:** run `npm run seed` in the backend folder.

## Next upgrades
Stripe/Razorpay checkout, real video upload, quizzes, certificates, course Q&A, email notifications, instructor revenue analytics, and admin moderation.


## Enhanced features and reliability fixes
- Wishlist: `GET /api/wishlist`, `POST /api/wishlist/:courseId`
- Course reviews: `GET /api/reviews/:courseId`, `POST /api/reviews/:courseId`
- Only enrolled students can submit reviews; one review per student per course (editable).
- Duplicate enrollments do not inflate course student counts.
- Lesson progress validates that a lesson belongs to the enrolled course.
- Backend checks for a sufficiently long `JWT_SECRET` before starting.

## Local verification
Run backend and frontend in separate terminals:
```bash
# Terminal 1
cd backend
npm install
npm run seed
npm run dev

# Terminal 2
cd frontend
npm install
npm run build
npm run dev
```
Check `http://localhost:5000/api/health` and `http://localhost:3000`.
