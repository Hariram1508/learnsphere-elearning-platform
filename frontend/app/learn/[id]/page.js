"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  HelpCircle,
  PlayCircle,
  RotateCcw
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import LessonPlayerMedia from "@/components/LessonPlayerMedia";
import QnaPanel from "@/components/QnaPanel";
import ReviewsPanel from "@/components/ReviewsPanel";

export default function LearnPage() {
  const { id } = useParams();
  const [enrollment, setEnrollment] = useState(null);
  const [active, setActive] = useState(null);
  const [tab, setTab] = useState("notes");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Quiz state
  const [answers, setAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);

  useEffect(() => {
    apiRequest("/enrollments/my")
      .then((d) => {
        const found = (d.enrollments || []).find((x) => x.course?._id === id);
        if (!found) {
          setError("You are not enrolled in this course yet.");
          return;
        }
        setEnrollment(found);
        const allLessons = (found.course.sections || []).flatMap((s) => s.lessons || []);
        const resumed = allLessons.find((l) => l._id === found.lastWatchedLesson) || allLessons[0] || null;
        setActive(resumed);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  const lessons = useMemo(
    () => (enrollment?.course?.sections || []).flatMap((s) => s.lessons || []),
    [enrollment]
  );

  const activeIndex = lessons.findIndex((l) => l._id === active?._id);
  const isCompleted = active && enrollment?.completedLessons?.includes(active._id);

  function selectLesson(lesson) {
    setActive(lesson);
    setAnswers({});
    setQuizResult(null);
  }

  async function toggleLessonComplete(completedVal) {
    if (!active) return;
    setBusy(true);
    try {
      const d = await apiRequest(`/enrollments/${id}/progress`, {
        method: "PATCH",
        body: JSON.stringify({ lessonId: active._id, completed: completedVal, setLastWatched: true })
      });
      setEnrollment((prev) => ({ ...prev, ...d.enrollment }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitQuiz(e) {
    e.preventDefault();
    if (!active?.quiz?.length) return;
    setBusy(true);
    try {
      const answerList = active.quiz.map((_, idx) => (answers[idx] !== undefined ? answers[idx] : -1));
      const d = await apiRequest(`/enrollments/${id}/quiz`, {
        method: "POST",
        body: JSON.stringify({ lessonId: active._id, answers: answerList })
      });
      setQuizResult(d);
      setEnrollment((prev) => ({ ...prev, ...d.enrollment }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <div className="container-shell py-24 text-center">
        <p className="font-semibold text-rose-600">{error}</p>
        <div className="mt-4 flex justify-center gap-4">
          <Link href={`/courses/${id}`} className="font-bold text-indigo-600 hover:underline">
            View course details
          </Link>
          <Link href="/login" className="font-bold text-slate-600 hover:underline">
            Log in
          </Link>
        </div>
      </div>
    );
  }

  if (!enrollment) {
    return <div className="container-shell py-24 text-center text-slate-500">Loading your course…</div>;
  }

  const prevQuizAttempt = (enrollment.quizScores || []).find((q) => q.lessonId === active?._id);

  return (
    <div className="container-shell py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/dashboard" className="text-sm font-bold text-indigo-600 hover:underline">
            ← Back to My Learning
          </Link>
          <h1 className="mt-2 text-2xl font-black sm:text-3xl">{enrollment.course.title}</h1>
        </div>
        {enrollment.progress === 100 && (
          <Link
            href={`/certificates/${id}`}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700"
          >
            <Award size={17} /> View Certificate
          </Link>
        )}
      </div>

      {enrollment.progress === 100 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <Award className="text-emerald-600" size={24} />
            <div>
              <p className="font-extrabold text-emerald-950">Congratulations! You completed 100% of this course.</p>
              <p className="text-xs text-emerald-700">Your LearnSphere Certificate of Completion is ready.</p>
            </div>
          </div>
          <Link href={`/certificates/${id}`} className="text-sm font-bold text-emerald-800 underline">
            Open certificate →
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-3xl bg-slate-950 shadow-xl">
            {active?.contentType === "quiz" ? (
              <div className="min-h-[380px] bg-white p-6 text-slate-900 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                      <HelpCircle size={14} /> Knowledge Check
                    </span>
                    <h2 className="mt-2 text-2xl font-black">{active.title}</h2>
                  </div>
                  {prevQuizAttempt && (
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${prevQuizAttempt.passed ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                      Last score: {prevQuizAttempt.score}/{prevQuizAttempt.total} ({prevQuizAttempt.passed ? "Passed" : "Try again"})
                    </span>
                  )}
                </div>

                {!active.quiz?.length ? (
                  <p className="py-10 text-sm text-slate-500">No questions have been added to this quiz yet.</p>
                ) : quizResult ? (
                  <div className="mt-6 space-y-5">
                    <div className={`rounded-2xl p-5 ${quizResult.passed ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
                      <p className="text-lg font-black">
                        You scored {quizResult.score} / {quizResult.total} ({quizResult.percentage}%)
                      </p>
                      <p className="mt-1 text-sm">
                        {quizResult.passed
                          ? "Great job! You passed and this lesson has been marked complete."
                          : "Score at least 60% to pass this quiz. Review the explanations below and try again!"}
                      </p>
                    </div>
                    <div className="space-y-3">
                      {quizResult.results.map((r, idx) => (
                        <div key={idx} className={`rounded-2xl border p-4 ${r.isCorrect ? "border-emerald-200 bg-emerald-50/40" : "border-rose-200 bg-rose-50/40"}`}>
                          <p className="text-sm font-bold text-slate-900">
                            {idx + 1}. {r.question}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-slate-600">
                            {r.isCorrect ? "✓ Correct" : `✗ Correct answer: ${active.quiz[idx]?.options?.[r.correctIndex]}`}
                          </p>
                          {r.explanation && <p className="mt-1.5 text-xs text-slate-500">{r.explanation}</p>}
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setQuizResult(null);
                        setAnswers({});
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <RotateCcw size={15} /> Retake quiz
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitQuiz} className="mt-6 space-y-6">
                    {active.quiz.map((q, idx) => (
                      <div key={q._id || idx} className="rounded-2xl border border-slate-200 p-4">
                        <p className="font-bold text-slate-900">
                          {idx + 1}. {q.question}
                        </p>
                        <div className="mt-3 space-y-2">
                          {q.options.map((opt, optIdx) => (
                            <label
                              key={optIdx}
                              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition ${
                                answers[idx] === optIdx
                                  ? "border-indigo-500 bg-indigo-50 font-semibold text-indigo-900"
                                  : "border-slate-200 hover:bg-slate-50"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`q-${idx}`}
                                checked={answers[idx] === optIdx}
                                onChange={() => setAnswers((prev) => ({ ...prev, [idx]: optIdx }))}
                                className="accent-indigo-600"
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button
                      disabled={busy}
                      className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {busy ? "Grading…" : "Submit quiz"}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <LessonPlayerMedia lesson={active} />
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 bg-slate-950 p-5 text-white">
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-slate-300">Course progress: {enrollment.progress}%</span>
                <div className="hidden h-2 w-32 overflow-hidden rounded-full bg-slate-800 sm:block">
                  <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${enrollment.progress}%` }} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={activeIndex <= 0}
                  onClick={() => selectLesson(lessons[activeIndex - 1])}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                >
                  <ChevronLeft size={15} /> Prev
                </button>
                <button
                  type="button"
                  disabled={busy || !active}
                  onClick={() => toggleLessonComplete(!isCompleted)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    isCompleted
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  <CheckCircle2 size={15} />
                  {isCompleted ? "Completed (undo)" : "Mark lesson complete"}
                </button>
                <button
                  type="button"
                  disabled={activeIndex < 0 || activeIndex >= lessons.length - 1}
                  onClick={() => selectLesson(lessons[activeIndex + 1])}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                >
                  Next <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </div>

          {/* Below-player tabs */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
              {[
                ["notes", "Lesson Notes & Resources"],
                ["qna", "Q&A Discussion"],
                ["reviews", "Reviews"]
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                    tab === key ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="pt-5">
              {tab === "notes" && (
                <div className="space-y-4">
                  <h3 className="text-lg font-black">{active?.title}</h3>
                  <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
                    {active?.articleContent || enrollment.course.description}
                  </p>
                  {active?.resources?.length > 0 && (
                    <div className="pt-3">
                      <h4 className="text-sm font-extrabold text-slate-800">Downloadable &amp; external resources</h4>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {active.resources.map((res, idx) => (
                          <a
                            key={idx}
                            href={res.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-indigo-600 hover:border-indigo-300"
                          >
                            <ExternalLink size={13} /> {res.title}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tab === "qna" && <QnaPanel courseId={id} activeLessonId={active?._id || ""} canPost />}
              {tab === "reviews" && <ReviewsPanel courseId={id} />}
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-slate-900">Course curriculum</h3>
            <span className="text-xs font-bold text-indigo-600">{enrollment.progress}% done</span>
          </div>
          <div className="mt-4 space-y-5">
            {(enrollment.course.sections || []).map((section, sIdx) => (
              <div key={section._id || sIdx}>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  {sIdx + 1}. {section.title}
                </p>
                <div className="space-y-1.5">
                  {(section.lessons || []).map((lesson, lIdx) => {
                    const done = enrollment.completedLessons.includes(lesson._id);
                    const isCurrent = active?._id === lesson._id;
                    const Icon =
                      lesson.contentType === "article"
                        ? FileText
                        : lesson.contentType === "quiz"
                        ? HelpCircle
                        : PlayCircle;
                    return (
                      <button
                        key={lesson._id || lIdx}
                        onClick={() => selectLesson(lesson)}
                        className={`flex w-full items-center gap-3 rounded-xl p-3 text-left text-sm transition ${
                          isCurrent ? "bg-indigo-50 font-bold text-indigo-700" : "hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <Icon size={17} className="shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate">{lesson.title}</p>
                          <p className="text-[11px] font-normal text-slate-400">{lesson.duration || "05:00"}</p>
                        </div>
                        {done && <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
