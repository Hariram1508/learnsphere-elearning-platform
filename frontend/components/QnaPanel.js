"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, MessageSquare, Send } from "lucide-react";
import { apiRequest, getStoredToken } from "@/lib/api";

export default function QnaPanel({ courseId, activeLessonId = "", canPost = false }) {
  const [questions, setQuestions] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [replyText, setReplyText] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadQuestions() {
    try {
      const data = await apiRequest(`/questions/${courseId}`);
      setQuestions(data.questions || []);
    } catch {
      setQuestions([]);
    }
  }

  useEffect(() => {
    if (courseId && !String(courseId).startsWith("demo-")) {
      loadQuestions();
    }
  }, [courseId]);

  async function handleAsk(e) {
    e.preventDefault();
    if (!getStoredToken()) {
      setMessage("Please log in to ask a question.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      await apiRequest(`/questions/${courseId}`, {
        method: "POST",
        body: JSON.stringify({ title, body, lessonId: activeLessonId })
      });
      setTitle("");
      setBody("");
      setMessage("Question posted!");
      await loadQuestions();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleReply(questionId) {
    const text = (replyText[questionId] || "").trim();
    if (!text) return;
    try {
      await apiRequest(`/questions/${questionId}/answers`, {
        method: "POST",
        body: JSON.stringify({ body: text })
      });
      setReplyText((prev) => ({ ...prev, [questionId]: "" }));
      await loadQuestions();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function handleResolve(questionId) {
    try {
      await apiRequest(`/questions/${questionId}/resolve`, { method: "PATCH" });
      await loadQuestions();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="space-y-6">
      {canPost && (
        <form onSubmit={handleAsk} className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <MessageSquare size={18} className="text-indigo-600" /> Ask a question
          </h3>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Summarize your question in one line..."
            className="mt-3 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
          />
          <textarea
            required
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share details, context, or where you got stuck..."
            className="mt-3 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              disabled={busy}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {busy ? "Posting…" : "Post question"}
            </button>
            {message && <span className="text-xs font-semibold text-indigo-700">{message}</span>}
          </div>
        </form>
      )}

      {!canPost && message && <p className="text-sm text-rose-600">{message}</p>}

      {questions.length ? (
        <div className="space-y-4">
          {questions.map((q) => (
            <article key={q._id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-slate-900">{q.title}</h4>
                    {q.resolved && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        <CheckCircle2 size={12} /> Resolved
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Asked by <strong className="text-slate-600">{q.authorName}</strong> ·{" "}
                    {new Date(q.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {canPost && (
                  <button
                    type="button"
                    onClick={() => handleResolve(q._id)}
                    className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-bold text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                  >
                    {q.resolved ? "Reopen" : "Mark resolved"}
                  </button>
                )}
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-700">{q.body}</p>

              {q.answers?.length > 0 && (
                <div className="mt-4 space-y-2.5 border-l-2 border-indigo-100 pl-4">
                  {q.answers.map((ans) => (
                    <div key={ans._id} className="rounded-xl bg-slate-50 p-3">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-slate-800">{ans.authorName}</span>
                        {ans.isInstructorAnswer && (
                          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                            Instructor
                          </span>
                        )}
                        <span className="text-slate-400">· {new Date(ans.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-700">{ans.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {canPost && (
                <div className="mt-4 flex gap-2">
                  <input
                    value={replyText[q._id] || ""}
                    onChange={(e) => setReplyText((prev) => ({ ...prev, [q._id]: e.target.value }))}
                    placeholder="Write a helpful reply..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleReply(q._id)}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600"
                  >
                    <Send size={13} /> Reply
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No questions yet. Start a conversation about this course!
        </div>
      )}
    </div>
  );
}
