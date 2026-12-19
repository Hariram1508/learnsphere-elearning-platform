"use client";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function ReviewsPanel({ courseId, onReviewSaved }) {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const isDemo = String(courseId).startsWith("demo-");

  useEffect(() => {
    if (!courseId || isDemo) return;
    apiRequest(`/reviews/${courseId}`)
      .then((d) => setReviews(d.reviews || []))
      .catch(() => {});
  }, [courseId, isDemo]);

  async function submit(e) {
    e.preventDefault();
    if (isDemo) {
      setMessage("Start the backend server and enroll in a live course to submit reviews.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const d = await apiRequest(`/reviews/${courseId}`, {
        method: "POST",
        body: JSON.stringify({ rating, comment })
      });
      setMessage(d.message);
      const fresh = await apiRequest(`/reviews/${courseId}`);
      setReviews(fresh.reviews || []);
      setComment("");
      if (onReviewSaved) onReviewSaved();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-black">Learner reviews</h2>
      <form onSubmit={submit} className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-sm font-bold text-slate-800">Share your experience (enrolled students only)</p>
        <div className="mt-3 flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}>
              <Star
                size={23}
                className={n <= rating ? "text-amber-400" : "text-slate-300"}
                fill={n <= rating ? "currentColor" : "none"}
              />
            </button>
          ))}
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          rows="3"
          placeholder="What did you enjoy about this course?"
          className="mt-3 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
        />
        <button
          disabled={busy}
          className="mt-3 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {busy ? "Saving…" : "Submit review"}
        </button>
        {message && <p className="mt-3 text-sm font-medium text-indigo-700">{message}</p>}
      </form>

      <div className="mt-5 space-y-3">
        {reviews.length ? (
          reviews.map((r) => (
            <article key={r._id} className="rounded-2xl border border-slate-100 bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">{r.studentName}</p>
                  <p className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
                <span className="flex items-center gap-1 text-sm font-bold text-amber-500">
                  <Star size={14} fill="currentColor" /> {r.rating}/5
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{r.comment || "Rated this course."}</p>
            </article>
          ))
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            No reviews yet. Be the first enrolled student to review this course!
          </p>
        )}
      </div>
    </section>
  );
}
