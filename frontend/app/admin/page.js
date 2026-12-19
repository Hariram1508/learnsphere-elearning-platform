"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, MessageSquare, ShieldCheck, Trash2, Users } from "lucide-react";
import { apiRequest, getStoredUser } from "@/lib/api";

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [tab, setTab] = useState("courses");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadAll() {
    try {
      const [ov, usr, rev] = await Promise.all([
        apiRequest("/admin/overview"),
        apiRequest("/admin/users"),
        apiRequest("/admin/reviews")
      ]);
      setStats(ov.stats);
      setCourses(ov.courses || []);
      setUsers(usr.users || []);
      setReviews(rev.reviews || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    if (stored?.role === "admin") {
      loadAll();
    }
  }, []);

  async function togglePublish(courseId) {
    try {
      const d = await apiRequest(`/admin/courses/${courseId}/publish`, { method: "PATCH" });
      setMessage(d.message);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteCourse(courseId) {
    try {
      await apiRequest(`/courses/${courseId}`, { method: "DELETE" });
      setMessage("Course removed.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeRole(userId, role) {
    try {
      const d = await apiRequest(`/admin/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role })
      });
      setMessage(d.message);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeUser(userId) {
    try {
      await apiRequest(`/admin/users/${userId}`, { method: "DELETE" });
      setMessage("User deleted.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeReview(reviewId) {
    try {
      await apiRequest(`/admin/reviews/${reviewId}`, { method: "DELETE" });
      setMessage("Review removed.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  if (user?.role !== "admin") {
    return (
      <div className="container-shell max-w-xl py-20 text-center">
        <ShieldCheck className="mx-auto text-indigo-600" size={40} />
        <h1 className="mt-4 text-3xl font-black">Admin access required</h1>
        <p className="mt-2 text-sm text-slate-500">
          Log in with an administrator account (e.g. the Admin Demo account on the login page) to manage users, courses, and reviews.
        </p>
        <Link href="/login?redirect=/admin" className="mt-6 inline-block rounded-full bg-indigo-600 px-6 py-3 text-sm font-bold text-white">
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="container-shell py-12">
      <div className="flex items-center gap-3">
        <ShieldCheck className="text-indigo-600" size={30} />
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">PLATFORM MODERATION</p>
          <h1 className="text-3xl font-black">Admin Console</h1>
        </div>
      </div>

      {stats && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Users} label="Total Users" value={stats.totalUsers} />
          <StatCard icon={BookOpen} label="Published Courses" value={`${stats.publishedCourses} / ${stats.totalCourses}`} />
          <StatCard icon={ShieldCheck} label="Enrollments" value={stats.totalEnrollments} />
          <StatCard icon={MessageSquare} label="Reviews" value={stats.totalReviews} />
        </div>
      )}

      {message && <p className="mt-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{message}</p>}
      {error && <p className="mt-6 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}

      <div className="mt-8 flex flex-wrap gap-2">
        {[
          ["courses", `Courses (${courses.length})`],
          ["users", `Users (${users.length})`],
          ["reviews", `Reviews (${reviews.length})`]
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-full px-5 py-2 text-sm font-bold transition ${
              tab === key ? "bg-indigo-600 text-white" : "border border-slate-200 bg-white text-slate-600"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "courses" && (
        <div className="mt-6 space-y-3">
          {courses.map((c) => (
            <div key={c._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
              <div>
                <p className="font-extrabold text-slate-900">{c.title}</p>
                <p className="text-xs text-slate-500">
                  By {c.instructorName} · {c.category} · {c.studentsCount || 0} students ·{" "}
                  <span className={c.published ? "font-bold text-emerald-600" : "font-bold text-amber-600"}>
                    {c.published ? "Published" : "Unpublished"}
                  </span>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => togglePublish(c._id)}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  {c.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteCourse(c._id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "users" && (
        <div className="mt-6 space-y-3">
          {users.map((u) => (
            <div key={u._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
              <div>
                <p className="font-extrabold text-slate-900">{u.name}</p>
                <p className="text-xs text-slate-500">{u.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={u.role}
                  disabled={u._id === user.id}
                  onChange={(e) => changeRole(u._id, e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700"
                >
                  <option value="student">student</option>
                  <option value="instructor">instructor</option>
                  <option value="admin">admin</option>
                </select>
                {u._id !== user.id && (
                  <button
                    type="button"
                    onClick={() => removeUser(u._id)}
                    className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                    aria-label="Delete user"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "reviews" && (
        <div className="mt-6 space-y-3">
          {reviews.map((r) => (
            <div key={r._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  {r.studentName} · <span className="text-amber-500">{r.rating}/5</span>{" "}
                  <span className="font-normal text-slate-400">on {r.course?.title || "Course"}</span>
                </p>
                <p className="mt-1 text-xs text-slate-600">{r.comment || "(Rating only)"}</p>
              </div>
              <button
                type="button"
                onClick={() => removeReview(r._id)}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
              >
                <Trash2 size={13} /> Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <Icon size={20} className="text-indigo-600" />
      <p className="mt-4 text-3xl font-black text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
