"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, BookOpen, Clock3, GraduationCap, LogOut, PlayCircle, Settings, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { apiRequest, clearAuthSession, getStoredToken, getStoredUser } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getStoredToken()) {
      router.push("/login?redirect=/dashboard");
      return;
    }
    setUser(getStoredUser());
    apiRequest("/enrollments/my")
      .then((d) => setItems(d.enrollments || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  function logout() {
    clearAuthSession();
    router.push("/");
  }

  const filtered = items.filter((item) => {
    if (filter === "completed") return item.progress === 100;
    if (filter === "in_progress") return item.progress < 100;
    return true;
  });

  return (
    <div className="container-shell py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="font-bold text-indigo-600">STUDENT SPACE</p>
          <h1 className="mt-2 text-3xl font-black">Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""} 👋</h1>
          <p className="mt-2 text-slate-500">A little progress each day adds up to big results.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-indigo-200"
          >
            <Settings size={16} /> Profile
          </Link>
          <button
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 hover:border-rose-200 hover:text-rose-600"
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      </div>

      <div className="mt-9 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-indigo-600 p-6 text-white">
          <BookOpen />
          <p className="mt-5 text-3xl font-black">{items.length}</p>
          <p className="text-sm text-indigo-100">Courses enrolled</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Clock3 className="text-indigo-600" />
          <p className="mt-5 text-3xl font-black text-slate-900">{items.filter((x) => x.progress === 100).length}</p>
          <p className="text-sm text-slate-500">Courses completed</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <GraduationCap className="text-indigo-600" />
          <p className="mt-5 text-3xl font-black capitalize text-slate-900">{user?.role || "student"}</p>
          <p className="text-sm text-slate-500">Your account role</p>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-black">My learning</h2>
          <div className="flex gap-1.5 rounded-full bg-slate-100 p-1">
            {[
              ["all", "All"],
              ["in_progress", "In progress"],
              ["completed", "Completed"]
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                  filter === key ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <Link href="/#explore" className="text-sm font-bold text-indigo-600 hover:underline">
          Explore courses →
        </Link>
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-slate-400">Loading your enrollments…</p>
      ) : filtered.length ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {filtered.map((item) => (
            <div key={item._id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
              <img
                src={item.course?.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900"}
                className="h-32 w-full rounded-xl object-cover sm:w-40"
                alt={item.course?.title || "Course thumbnail"}
              />
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-slate-900">{item.course?.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{item.course?.instructorName}</p>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${item.progress}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-indigo-600">{item.progress}% complete</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/learn/${item.course?._id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    <PlayCircle size={14} /> {item.progress > 0 ? "Resume" : "Start learning"}
                  </Link>
                  {item.progress === 100 && (
                    <Link
                      href={`/certificates/${item.course?._id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                    >
                      <Award size={14} /> Certificate
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Sparkles className="mx-auto text-indigo-500" />
          <h3 className="mt-3 text-xl font-black">
            {items.length ? "No courses in this filter" : "Your learning journey starts here"}
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            {items.length ? "Switch tabs to see your other enrolled courses." : "Enroll in a course to see it in your dashboard."}
          </p>
          <Link href="/#explore" className="mt-5 inline-block rounded-full bg-indigo-600 px-6 py-3 text-sm font-bold text-white">
            Explore courses
          </Link>
        </div>
      )}
    </div>
  );
}
