"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Edit3,
  Eye,
  Plus,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Users
} from "lucide-react";
import { apiRequest, getStoredToken, getStoredUser } from "@/lib/api";

const EMPTY_COURSE = {
  title: "",
  subtitle: "",
  description: "",
  category: "Development",
  level: "Beginner",
  price: 0,
  language: "English",
  thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900",
  published: true,
  whatYouWillLearnText: "Master core concepts\nBuild a real-world project",
  requirementsText: "A computer with internet access",
  sections: [
    {
      title: "Getting Started",
      lessons: [
        {
          title: "Welcome to the course",
          duration: "05:00",
          contentType: "video",
          videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
          articleContent: "",
          isPreview: true,
          quiz: []
        }
      ]
    }
  ]
};

export default function TeachPage() {
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_COURSE);
  const [showBuilder, setShowBuilder] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const canTeach = user && (user.role === "instructor" || user.role === "admin");

  async function loadStudio() {
    try {
      const data = await apiRequest("/courses/instructor/my");
      setCourses(data.courses || []);
      setStats(data.stats || null);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    if (getStoredToken() && stored && (stored.role === "instructor" || stored.role === "admin")) {
      loadStudio();
    }
  }, []);

  function startNewCourse() {
    setEditingId(null);
    setForm(structuredClone(EMPTY_COURSE));
    setShowBuilder(true);
    setMessage("");
    setError("");
  }

  async function startEditCourse(courseId) {
    setError("");
    setMessage("");
    try {
      const { course } = await apiRequest(`/courses/${courseId}/manage`);
      setEditingId(course._id);
      setForm({
        title: course.title || "",
        subtitle: course.subtitle || "",
        description: course.description || "",
        category: course.category || "Development",
        level: course.level || "Beginner",
        price: course.price || 0,
        language: course.language || "English",
        thumbnail: course.thumbnail || "",
        published: course.published !== false,
        whatYouWillLearnText: (course.whatYouWillLearn || []).join("\n"),
        requirementsText: (course.requirements || []).join("\n"),
        sections: course.sections?.length ? course.sections : EMPTY_COURSE.sections
      });
      setShowBuilder(true);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveCourse(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const payload = {
      title: form.title,
      subtitle: form.subtitle,
      description: form.description,
      category: form.category,
      level: form.level,
      price: Number(form.price) || 0,
      language: form.language || "English",
      thumbnail: form.thumbnail,
      published: Boolean(form.published),
      whatYouWillLearn: form.whatYouWillLearnText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: form.requirementsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      sections: form.sections
    };

    try {
      if (editingId) {
        await apiRequest(`/courses/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
        setMessage("Course updated successfully.");
      } else {
        await apiRequest("/courses", { method: "POST", body: JSON.stringify(payload) });
        setMessage("Course created successfully!");
      }
      setShowBuilder(false);
      await loadStudio();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteCourse(courseId) {
    try {
      await apiRequest(`/courses/${courseId}`, { method: "DELETE" });
      setMessage("Course deleted.");
      await loadStudio();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleTogglePublish(course) {
    try {
      await apiRequest(`/courses/${course._id}`, {
        method: "PUT",
        body: JSON.stringify({ published: !course.published })
      });
      await loadStudio();
    } catch (err) {
      setError(err.message);
    }
  }

  // Curriculum builder helpers
  function addSection() {
    setForm((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          title: `Section ${prev.sections.length + 1}`,
          lessons: [{ title: "New lesson", duration: "06:00", contentType: "video", videoUrl: "", articleContent: "", isPreview: false, quiz: [] }]
        }
      ]
    }));
  }

  function updateSectionTitle(sIdx, value) {
    const next = structuredClone(form.sections);
    next[sIdx].title = value;
    setForm({ ...form, sections: next });
  }

  function removeSection(sIdx) {
    if (form.sections.length <= 1) return;
    setForm({ ...form, sections: form.sections.filter((_, i) => i !== sIdx) });
  }

  function addLesson(sIdx) {
    const next = structuredClone(form.sections);
    next[sIdx].lessons.push({
      title: "New lesson",
      duration: "06:00",
      contentType: "video",
      videoUrl: "",
      articleContent: "",
      isPreview: false,
      quiz: []
    });
    setForm({ ...form, sections: next });
  }

  function updateLesson(sIdx, lIdx, patch) {
    const next = structuredClone(form.sections);
    next[sIdx].lessons[lIdx] = { ...next[sIdx].lessons[lIdx], ...patch };
    setForm({ ...form, sections: next });
  }

  function removeLesson(sIdx, lIdx) {
    const next = structuredClone(form.sections);
    if (next[sIdx].lessons.length <= 1) return;
    next[sIdx].lessons = next[sIdx].lessons.filter((_, i) => i !== lIdx);
    setForm({ ...form, sections: next });
  }

  function addQuizQuestion(sIdx, lIdx) {
    const next = structuredClone(form.sections);
    const quiz = next[sIdx].lessons[lIdx].quiz || [];
    quiz.push({
      question: "",
      options: ["Option A", "Option B", "Option C"],
      correctIndex: 0,
      explanation: ""
    });
    next[sIdx].lessons[lIdx].quiz = quiz;
    setForm({ ...form, sections: next });
  }

  function updateQuizQuestion(sIdx, lIdx, qIdx, patch) {
    const next = structuredClone(form.sections);
    next[sIdx].lessons[lIdx].quiz[qIdx] = { ...next[sIdx].lessons[lIdx].quiz[qIdx], ...patch };
    setForm({ ...form, sections: next });
  }

  if (!canTeach) {
    return (
      <div className="container-shell max-w-2xl py-16 text-center">
        <Sparkles className="mx-auto text-indigo-600" size={36} />
        <p className="mt-4 font-bold text-indigo-600">INSTRUCTOR STUDIO</p>
        <h1 className="mt-2 text-4xl font-black">Share what you know on LearnSphere.</h1>
        <p className="mt-3 text-slate-500">
          {user
            ? `You are currently signed in as "${user.role}". Log in with an instructor account or create a new instructor account to build and manage courses.`
            : "Log in with an instructor account (or use the Instructor Demo account on the login page) to create courses, build curricula, and track students."}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/login?redirect=/teach" className="rounded-full bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700">
            Log in as Instructor
          </Link>
          <Link href="/register" className="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 hover:border-indigo-200">
            Create Instructor Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-shell py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-bold text-indigo-600">INSTRUCTOR STUDIO</p>
          <h1 className="mt-1 text-3xl font-black">Manage your courses &amp; curriculum</h1>
        </div>
        <button
          type="button"
          onClick={startNewCourse}
          className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700"
        >
          <Plus size={18} /> Create new course
        </button>
      </div>

      {stats && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-indigo-600 p-5 text-white">
            <BookOpen size={20} />
            <p className="mt-4 text-3xl font-black">{stats.totalCourses}</p>
            <p className="text-xs text-indigo-100">{stats.publishedCourses} published courses</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <Users size={20} className="text-indigo-600" />
            <p className="mt-4 text-3xl font-black text-slate-900">{stats.totalStudents}</p>
            <p className="text-xs text-slate-500">Total enrolled students</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <Star size={20} className="text-amber-500" />
            <p className="mt-4 text-3xl font-black text-slate-900">{stats.averageRating || "—"}</p>
            <p className="text-xs text-slate-500">Average rating ({stats.totalReviews} reviews)</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <TrendingUp size={20} className="text-emerald-600" />
            <p className="mt-4 text-3xl font-black text-slate-900">₹{stats.estimatedRevenue.toLocaleString()}</p>
            <p className="text-xs text-slate-500">Demo catalog value</p>
          </div>
        </div>
      )}

      {message && <p className="mt-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{message}</p>}
      {error && <p className="mt-6 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}

      {showBuilder && (
        <form onSubmit={handleSaveCourse} className="mt-8 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-xl font-black">{editingId ? "Edit course" : "Create a new course"}</h2>
            <button type="button" onClick={() => setShowBuilder(false)} className="text-sm font-bold text-slate-500 hover:text-slate-900">
              Cancel
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Course title" required value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
            <Field label="Short subtitle" value={form.subtitle} onChange={(v) => setForm({ ...form, subtitle: v })} />
          </div>

          <label className="block text-sm font-bold">
            Course description
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-indigo-500"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-4">
            <label className="text-sm font-bold">
              Category
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 font-normal">
                <option>Development</option>
                <option>Design</option>
                <option>Data Science</option>
                <option>Business</option>
                <option>Marketing</option>
              </select>
            </label>
            <label className="text-sm font-bold">
              Level
              <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 font-normal">
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>
            <label className="text-sm font-bold">
              Price (₹, 0 = Free)
              <input
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-indigo-500"
              />
            </label>
            <Field label="Language" value={form.language} onChange={(v) => setForm({ ...form, language: v })} />
          </div>

          <Field label="Thumbnail image URL" value={form.thumbnail} onChange={(v) => setForm({ ...form, thumbnail: v })} />

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-bold">
              What students will learn (one per line)
              <textarea
                rows={3}
                value={form.whatYouWillLearnText}
                onChange={(e) => setForm({ ...form, whatYouWillLearnText: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-indigo-500"
              />
            </label>
            <label className="text-sm font-bold">
              Requirements (one per line)
              <textarea
                rows={3}
                value={form.requirementsText}
                onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-indigo-500"
              />
            </label>
          </div>

          {/* Curriculum Builder */}
          <div className="space-y-4 border-t border-slate-100 pt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black">Curriculum builder</h3>
              <button
                type="button"
                onClick={addSection}
                className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
              >
                <Plus size={14} /> Add section
              </button>
            </div>

            {form.sections.map((section, sIdx) => (
              <div key={sIdx} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
                <div className="flex items-center gap-3">
                  <input
                    required
                    value={section.title}
                    onChange={(e) => updateSectionTitle(sIdx, e.target.value)}
                    placeholder="Section title"
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-indigo-500"
                  />
                  {form.sections.length > 1 && (
                    <button type="button" onClick={() => removeSection(sIdx)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                <div className="space-y-3 pl-2">
                  {section.lessons.map((lesson, lIdx) => (
                    <div key={lIdx} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                      <div className="grid gap-3 sm:grid-cols-[1fr_110px_130px_auto]">
                        <input
                          required
                          value={lesson.title}
                          onChange={(e) => updateLesson(sIdx, lIdx, { title: e.target.value })}
                          placeholder="Lesson title"
                          className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                        />
                        <input
                          value={lesson.duration || ""}
                          onChange={(e) => updateLesson(sIdx, lIdx, { duration: e.target.value })}
                          placeholder="05:00"
                          className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                        />
                        <select
                          value={lesson.contentType || "video"}
                          onChange={(e) => updateLesson(sIdx, lIdx, { contentType: e.target.value })}
                          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                        >
                          <option value="video">Video</option>
                          <option value="article">Article</option>
                          <option value="quiz">Quiz</option>
                        </select>
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                            <input
                              type="checkbox"
                              checked={Boolean(lesson.isPreview)}
                              onChange={(e) => updateLesson(sIdx, lIdx, { isPreview: e.target.checked })}
                            />
                            Preview
                          </label>
                          {section.lessons.length > 1 && (
                            <button type="button" onClick={() => removeLesson(sIdx, lIdx)} className="text-rose-500 hover:text-rose-700">
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </div>

                      {lesson.contentType === "video" && (
                        <input
                          value={lesson.videoUrl || ""}
                          onChange={(e) => updateLesson(sIdx, lIdx, { videoUrl: e.target.value })}
                          placeholder="Video URL (MP4, YouTube, or Vimeo)"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                        />
                      )}

                      {lesson.contentType !== "quiz" && (
                        <textarea
                          rows={2}
                          value={lesson.articleContent || ""}
                          onChange={(e) => updateLesson(sIdx, lIdx, { articleContent: e.target.value })}
                          placeholder="Lesson reading notes or summary..."
                          className="w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-indigo-500"
                        />
                      )}

                      {lesson.contentType === "quiz" && (
                        <div className="space-y-2 rounded-xl bg-slate-50 p-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-700">Quiz questions ({lesson.quiz?.length || 0})</span>
                            <button
                              type="button"
                              onClick={() => addQuizQuestion(sIdx, lIdx)}
                              className="text-xs font-bold text-indigo-600 hover:underline"
                            >
                              + Add question
                            </button>
                          </div>
                          {(lesson.quiz || []).map((q, qIdx) => (
                            <div key={qIdx} className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-xs">
                              <input
                                value={q.question}
                                onChange={(e) => updateQuizQuestion(sIdx, lIdx, qIdx, { question: e.target.value })}
                                placeholder={`Question ${qIdx + 1}`}
                                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold"
                              />
                              <input
                                value={(q.options || []).join(" | ")}
                                onChange={(e) =>
                                  updateQuizQuestion(sIdx, lIdx, qIdx, {
                                    options: e.target.value.split("|").map((o) => o.trim())
                                  })
                                }
                                placeholder="Options separated by | (e.g. Option A | Option B | Option C)"
                                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                              />
                              <div className="grid gap-2 sm:grid-cols-2">
                                <input
                                  type="number"
                                  min={0}
                                  value={q.correctIndex}
                                  onChange={(e) => updateQuizQuestion(sIdx, lIdx, qIdx, { correctIndex: Number(e.target.value) })}
                                  placeholder="Correct option index (0-based)"
                                  className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                                />
                                <input
                                  value={q.explanation || ""}
                                  onChange={(e) => updateQuizQuestion(sIdx, lIdx, qIdx, { explanation: e.target.value })}
                                  placeholder="Explanation (optional)"
                                  className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addLesson(sIdx)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline"
                  >
                    <Plus size={14} /> Add lesson to {section.title}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
            />
            Publish course immediately to catalog
          </label>

          <button
            disabled={busy}
            className="rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? "Saving…" : editingId ? "Save course changes" : "Create course"}
          </button>
        </form>
      )}

      {/* Instructor's Courses List */}
      <div className="mt-10">
        <h2 className="text-xl font-black">Your courses</h2>
        {courses.length ? (
          <div className="mt-4 space-y-3">
            {courses.map((course) => (
              <div
                key={course._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900"}
                    alt={course.title}
                    className="h-16 w-24 rounded-xl object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-slate-900">{course.title}</h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          course.published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {course.published ? "Published" : "Draft"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {course.category} · {course.level} · {course.price > 0 ? `₹${course.price}` : "Free"} · {course.studentsCount || 0} students
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/courses/${course._id}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    <Eye size={14} /> View
                  </Link>
                  <button
                    type="button"
                    onClick={() => startEditCourse(course._id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    <Edit3 size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(course)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    {course.published ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(course._id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            You haven&apos;t created any courses yet. Click &ldquo;Create new course&rdquo; to publish your first one!
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, required = false }) {
  return (
    <label className="block text-sm font-bold">
      {label}
      <input
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-indigo-500"
      />
    </label>
  );
}
