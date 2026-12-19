"use client";
import { useEffect, useState } from "react";
import { ArrowUpDown, Search, SlidersHorizontal } from "lucide-react";
import CourseCard from "./CourseCard";
import { CATEGORIES, apiRequest, demoCourses, getStoredToken } from "@/lib/api";

export default function CourseExplorer() {
  const [courses, setCourses] = useState(demoCourses);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);

  useEffect(() => {
    if (getStoredToken()) {
      apiRequest("/wishlist")
        .then((d) => setWishlistIds(new Set((d.courses || []).map((c) => c._id))))
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const query = new URLSearchParams({ search, category, level, sort });

    apiRequest(`/courses?${query}`)
      .then((data) => {
        if (!active) return;
        setOfflineMode(false);
        setCourses(data.courses || []);
      })
      .catch(() => {
        if (!active) return;
        setOfflineMode(true);
        const filtered = demoCourses.filter(
          (c) =>
            (category === "All" || c.category === category) &&
            (level === "All" || c.level === level) &&
            `${c.title} ${c.subtitle} ${c.instructorName}`.toLowerCase().includes(search.toLowerCase())
        );
        setCourses(filtered);
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [search, category, level, sort]);

  function handleWishlistToggle(courseId, saved) {
    setWishlistIds((prev) => {
      const next = new Set(prev);
      if (saved) next.add(courseId);
      else next.delete(courseId);
      return next;
    });
  }

  return (
    <section id="explore" className="container-shell py-16">
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-[.18em] text-indigo-600">Explore courses</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Find your next skill</h2>
          <p className="mt-2 text-slate-500">Curated learning paths for your next big move.</p>
        </div>
        <div className="flex w-full items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm md:max-w-sm">
          <Search size={19} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses or instructors..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                category === item
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-500">
            <SlidersHorizontal size={16} />
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-700 outline-none"
            >
              <option value="All">All levels</option>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-500">
            <ArrowUpDown size={16} />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-700 outline-none"
            >
              <option value="newest">Newest</option>
              <option value="popular">Most popular</option>
              <option value="rating">Highest rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </label>
        </div>
      </div>

      {offlineMode && (
        <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
          Showing offline demo catalog — start the backend server &amp; MongoDB to load live courses, enrollments, and reviews.
        </div>
      )}

      {loading && <p className="mb-4 text-sm text-slate-400">Refreshing courses…</p>}

      {courses.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {courses.map((course) => (
            <CourseCard
              key={course._id}
              course={course}
              wishlisted={wishlistIds.has(course._id)}
              onWishlistToggle={handleWishlistToggle}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          <p className="font-bold text-slate-700">No courses match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setLevel("All");
            }}
            className="mt-3 text-sm font-bold text-indigo-600 hover:underline"
          >
            Reset filters
          </button>
        </div>
      )}
    </section>
  );
}
