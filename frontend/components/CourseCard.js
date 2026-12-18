import Link from "next/link";
import { Star, Users, ArrowUpRight } from "lucide-react";
import WishlistButton from "./WishlistButton";

export default function CourseCard({ course }) {
  return <Link href={`/courses/${course._id}`} className="course-card group overflow-hidden rounded-3xl border border-slate-200 bg-white">
    <div className="relative h-48 overflow-hidden bg-indigo-50">
      <img src={course.thumbnail} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>
      <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-indigo-700">{course.category}</span>
      {!String(course._id).startsWith("demo-") && <WishlistButton courseId={course._id}/>} 
      <span className="absolute bottom-4 right-4 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-bold text-white">{course.level}</span>
    </div>
    <div className="p-5">
      <div className="mb-2 flex items-center gap-1 text-xs font-bold text-amber-500"><Star size={14} fill="currentColor"/> {course.rating || "4.8"} <span className="font-medium text-slate-400">({(course.ratingCount || 0).toLocaleString()} reviews)</span></div>
      <h3 className="min-h-[52px] text-lg font-extrabold leading-snug text-slate-900 group-hover:text-indigo-700">{course.title}</h3>
      <p className="mt-2 line-clamp-2 text-sm text-slate-500">{course.subtitle || course.description}</p>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <div><p className="text-xs text-slate-400">Instructor</p><p className="text-sm font-bold text-slate-700">{course.instructorName || course.instructor?.name || "LearnSphere Instructor"}</p></div>
        <div className="text-right"><p className="text-lg font-black text-slate-900">{course.price > 0 ? `₹${course.price}` : "Free"}</p><p className="flex items-center justify-end gap-1 text-xs text-slate-400"><Users size={12}/> {(course.studentsCount || 0).toLocaleString()}</p></div>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm font-bold text-indigo-600"><span>View course</span><ArrowUpRight size={18}/></div>
    </div>
  </Link>;
}
