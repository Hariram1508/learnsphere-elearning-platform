"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Award,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  Globe2,
  Heart,
  HelpCircle,
  PlayCircle,
  ShieldCheck,
  Star,
  Users,
  X
} from "lucide-react";
import { apiRequest, demoCourses, getStoredToken } from "@/lib/api";
import ReviewsPanel from "@/components/ReviewsPanel";
import LessonPlayerMedia from "@/components/LessonPlayerMedia";

export default function CourseDetails() {
  const { id } = useParams();
  const router = useRouter();
  const isDemo = String(id).startsWith("demo-");

  const [course, setCourse] = useState(demoCourses.find((c) => c._id === id) || null);
  const [enrolled, setEnrolled] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [previewLesson, setPreviewLesson] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  async function loadCourse() {
    if (isDemo) return;
    try {
      const data = await apiRequest(`/courses/${id}`);
      setCourse(data.course);
    } catch {
      // keep existing or null
    }
  }

  useEffect(() => {
    loadCourse();
    if (!isDemo && getStoredToken()) {
      apiRequest("/enrollments/my")
        .then((d) => setEnrolled((d.enrollments || []).some((e) => e.course?._id === id)))
        .catch(() => {});
      apiRequest("/wishlist")
        .then((d) => setWishlisted((d.courses || []).some((c) => c._id === id)))
        .catch(() => {});
    }
  }, [id, isDemo]);

  async function completeEnrollment() {
    if (!getStoredToken()) {
      router.push(`/login?redirect=/courses/${id}`);
      return;
    }
    if (isDemo) {
      setError("Demo preview course cannot be enrolled offline. Run the backend + seed script to enroll in live courses.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const data = await apiRequest(`/enrollments/${id}`, { method: "POST" });
      setEnrolled(true);
      setCheckoutOpen(false);
      setMessage(data.message || "You are enrolled!");
      loadCourse();
    } catch (err) {
      if (err.status === 401) router.push(`/login?redirect=/courses/${id}`);
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleEnrollClick() {
    if (!getStoredToken()) {
      router.push(`/login?redirect=/courses/${id}`);
      return;
    }
    if (course?.price > 0) {
      setCheckoutOpen(true);
    } else {
      completeEnrollment();
    }
  }

  async function handleToggleWishlist() {
    if (!getStoredToken()) {
      router.push(`/login?redirect=/courses/${id}`);
      return;
    }
    if (isDemo) return;
    try {
      const d = await apiRequest(`/wishlist/${id}`, { method: "POST" });
      setWishlisted(d.saved);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!course) {
    return (
      <div className="container-shell py-24 text-center">
        <h1 className="text-2xl font-black">Course not found</h1>
        <Link href="/" className="mt-4 inline-block font-bold text-indigo-600">
          Back to courses
        </Link>
      </div>
    );
  }

  const sections = course.sections?.length
    ? course.sections
    : [
        {
          title: "Getting started",
          lessons: [
            { _id: "preview-1", title: "Welcome to the course", duration: "05:00", contentType: "video", isPreview: true },
            { _id: "preview-2", title: "Your learning roadmap", duration: "08:00", contentType: "article" }
          ]
        }
      ];

  const totalLessons = sections.reduce((sum, s) => sum + (s.lessons?.length || 0), 0);

  return (
    <div className="bg-white">
      <section className="bg-slate-950 py-14 text-white">
        <div className="container-shell grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="mb-5 flex gap-2 text-sm text-indigo-300">
              <Link href="/" className="hover:underline">Home</Link>
              <span>/</span>
              <span>{course.category}</span>
            </div>
            <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-200">
              {course.category} · {course.level}
            </span>
            <h1 className="mt-5 max-w-3xl text-4xl font-black leading-tight sm:text-5xl">{course.title}</h1>
            <p className="mt-4 max-w-2xl text-lg text-slate-300">{course.subtitle || course.description}</p>
            <div className="mt-6 flex flex-wrap gap-5 text-sm text-slate-300">
              <span className="flex items-center gap-1 text-amber-300">
                <Star size={16} fill="currentColor" /> {course.rating || "4.8"} ({course.ratingCount || 0} reviews)
              </span>
              <span className="flex items-center gap-1">
                <Users size={16} /> {(course.studentsCount || 0).toLocaleString()} learners
              </span>
              <span className="flex items-center gap-1">
                <Globe2 size={16} /> {course.language || "English"}
              </span>
            </div>
            <p className="mt-6 text-sm text-slate-300">
              Created by <strong className="text-white">{course.instructorName || course.instructor?.name || "LearnSphere Instructor"}</strong>
            </p>
            {course.instructor?.bio && <p className="mt-2 max-w-xl text-xs text-slate-400">{course.instructor.bio}</p>}
          </div>

          <div className="overflow-hidden rounded-3xl bg-white text-slate-900 shadow-2xl">
            <img
              src={course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900"}
              alt={course.title}
              className="h-52 w-full object-cover"
            />
            <div className="p-6">
              <div className="flex items-center justify-between">
                <p className="text-3xl font-black">{course.price > 0 ? `₹${course.price}` : "Free"}</p>
                {!isDemo && (
                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-rose-200 hover:text-rose-600"
                  >
                    <Heart size={15} className="text-rose-500" fill={wishlisted ? "currentColor" : "none"} />
                    {wishlisted ? "Saved" : "Wishlist"}
                  </button>
                )}
              </div>

              {enrolled ? (
                <Link
                  href={`/learn/${id}`}
                  className="mt-5 block w-full rounded-xl bg-emerald-600 py-3.5 text-center font-bold text-white transition hover:bg-emerald-700"
                >
                  Continue learning →
                </Link>
              ) : (
                <button
                  onClick={handleEnrollClick}
                  disabled={busy}
                  className="mt-5 w-full rounded-xl bg-indigo-600 py-3.5 font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {busy ? "Enrolling…" : course.price > 0 ? "Enroll now (Demo)" : "Enroll for free"}
                </button>
              )}

              {message && <p className="mt-3 text-sm font-semibold text-emerald-700">{message}</p>}
              {error && <p className="mt-3 text-sm font-semibold text-rose-600">{error}</p>}
              <p className="mt-4 text-center text-xs text-slate-400">Demo enrollment · No payment is collected</p>

              <div className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
                <p className="flex items-center gap-2">
                  <PlayCircle size={16} className="text-indigo-500" /> {totalLessons} structured lessons &amp; quizzes
                </p>
                <p className="flex items-center gap-2">
                  <Clock3 size={16} className="text-indigo-500" /> Learn at your own pace
                </p>
                <p className="flex items-center gap-2">
                  <Award size={16} className="text-indigo-500" /> Completion certificate included
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-shell grid gap-12 py-14 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="text-2xl font-black">What you&apos;ll learn</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {(course.whatYouWillLearn?.length
              ? course.whatYouWillLearn
              : ["Build practical skills", "Learn from guided lessons", "Apply concepts in projects"]
            ).map((item) => (
              <p key={item} className="flex gap-2 text-sm text-slate-600">
                <CheckCircle2 size={18} className="shrink-0 text-emerald-500" />
                {item}
              </p>
            ))}
          </div>

          <h2 className="mt-10 text-2xl font-black">About this course</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{course.description}</p>

          <h2 className="mt-12 text-2xl font-black">Course content</h2>
          <p className="mt-1 text-sm text-slate-500">
            {sections.length} sections · {totalLessons} lessons
          </p>
          <div className="mt-5 space-y-3">
            {sections.map((section, i) => (
              <div key={section._id || i} className="rounded-2xl border border-slate-200 p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-extrabold text-slate-900">{section.title}</h3>
                  <span className="text-xs font-semibold text-slate-400">{section.lessons?.length || 0} lessons</span>
                </div>
                <div className="mt-4 space-y-3">
                  {section.lessons?.map((lesson, j) => {
                    const Icon =
                      lesson.contentType === "article"
                        ? FileText
                        : lesson.contentType === "quiz"
                        ? HelpCircle
                        : PlayCircle;
                    return (
                      <div key={lesson._id || j} className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-sm">
                        <span className="flex items-center gap-2 text-slate-700">
                          <Icon size={16} className="shrink-0 text-indigo-500" />
                          <span>{lesson.title}</span>
                        </span>
                        <div className="flex items-center gap-3">
                          {lesson.isPreview && (
                            <button
                              type="button"
                              onClick={() => setPreviewLesson(lesson)}
                              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-600 hover:bg-indigo-100"
                            >
                              <Eye size={12} /> Preview
                            </button>
                          )}
                          <span className="text-xs text-slate-400">{lesson.duration}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="h-fit space-y-6">
          <div className="rounded-3xl bg-indigo-50 p-6">
            <h3 className="text-lg font-black">Requirements</h3>
            <ul className="mt-4 list-inside list-disc space-y-2 text-sm text-slate-600">
              {(course.requirements?.length ? course.requirements : ["A computer and internet connection", "Curiosity to learn"]).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="mt-6 text-sm leading-6 text-slate-600">Start learning today and earn a verified LearnSphere certificate upon completing every lesson.</p>
          </div>
        </aside>

        <div className="lg:col-span-2">
          <ReviewsPanel courseId={id} onReviewSaved={loadCourse} />
        </div>
      </section>

      {previewLesson && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl overflow-hidden rounded-3xl bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4 text-white">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">Free Lesson Preview</p>
                <h3 className="font-extrabold">{previewLesson.title}</h3>
              </div>
              <button type="button" onClick={() => setPreviewLesson(null)} className="rounded-full p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <LessonPlayerMedia lesson={previewLesson} />
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900">Demo Checkout</h3>
              <button type="button" onClick={() => setCheckoutOpen(false)} className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="font-bold text-slate-900">{course.title}</p>
              <p className="mt-1 text-xs text-slate-500">By {course.instructorName}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-sm">
                <span className="text-slate-600">Course price</span>
                <span className="font-bold text-slate-900">₹{course.price}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-sm">
                <span className="text-slate-600">Demo learning discount</span>
                <span className="font-bold text-emerald-600">-₹{course.price}</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-base font-black">
                <span>Total due now</span>
                <span className="text-indigo-600">₹0 (Demo Mode)</span>
              </div>
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={15} className="shrink-0 text-emerald-500" />
              Simulated checkout for local learning. No payment is processed.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={completeEnrollment}
              className="mt-5 w-full rounded-xl bg-indigo-600 py-3.5 font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {busy ? "Enrolling…" : "Complete Demo Enrollment"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
