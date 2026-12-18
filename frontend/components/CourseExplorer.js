"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import CourseCard from "./CourseCard";
import { apiRequest, demoCourses } from "@/lib/api";

const categories = ["All", "Development", "Design", "Data Science", "Business"];
export default function CourseExplorer() {
  const [courses, setCourses] = useState(demoCourses);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const query = new URLSearchParams({ search, category, level });
    apiRequest(`/courses?${query}`).then((data) => {
      if (active && data.courses?.length) setCourses(data.courses);
      else if (active) setCourses(demoCourses.filter(c => (category === "All" || c.category === category) && (level === "All" || c.level === level) && `${c.title} ${c.subtitle}`.toLowerCase().includes(search.toLowerCase())));
    }).catch(() => {
      if (active) setCourses(demoCourses.filter(c => (category === "All" || c.category === category) && (level === "All" || c.level === level) && `${c.title} ${c.subtitle}`.toLowerCase().includes(search.toLowerCase())));
    }).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [search, category, level]);

  return <section id="explore" className="container-shell py-16">
    <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div><p className="text-sm font-extrabold uppercase tracking-[.18em] text-indigo-600">Explore courses</p><h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Find your next skill</h2><p className="mt-2 text-slate-500">Curated learning paths for your next big move.</p></div>
      <div className="flex w-full items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm md:max-w-sm"><Search size={19} className="text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search courses..." className="w-full bg-transparent text-sm outline-none"/></div>
    </div>
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap gap-2">{categories.map(item=><button key={item} onClick={()=>setCategory(item)} className={`rounded-full px-4 py-2 text-sm font-bold transition ${category===item?"bg-indigo-600 text-white shadow-md shadow-indigo-200":"border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-600"}`}>{item}</button>)}</div>
      <label className="flex items-center gap-2 text-sm text-slate-500"><SlidersHorizontal size={16}/><select value={level} onChange={e=>setLevel(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-700 outline-none"><option>All</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
    </div>
    {loading && <p className="mb-4 text-sm text-slate-400">Refreshing courses…</p>}
    {courses.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{courses.map(course=><CourseCard key={course._id} course={course}/>)}</div> : <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">No courses match your filters. Try another search.</div>}
  </section>;
}
