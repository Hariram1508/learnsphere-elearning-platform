import Link from "next/link";
import { Star, Users, ArrowUpRight, BookOpen } from "lucide-react";
import WishlistButton from "./WishlistButton";

export default function CourseCard({ course, wishlisted = false, onWishlistToggle }) {
  const lessonCount = (course.sections || []).reduce((sum, s) => sum + (s.lessons?.length || 0), 0);

  return (
    <Link href={`/courses/${course._id}`} className="course-card group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <div className="relative h-48 overflow-hidden bg-indigo-50">
        <img
          src={course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900"}
          alt={course.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-indigo-700">
          {course.category}
        </span>
        {!String(course._id).startsWith("demo-") && (
          <WishlistButton courseId={course._id} initialSaved={wishlisted} onToggle={onWishlistToggle} />
        )}
        <span className="absolute bottom-4 right-4 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-bold text-white">
          {course.level}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1 font-bold text-amber-500">
            <Star size={14} fill="currentColor" /> {course.rating || "4.8"}{" "}
            <span className="font-medium text-slate-400">({(course.ratingCount || 0).toLocaleString()})</span>
          </span>
          {lessonCount > 0 && (
            <span className="flex items-center gap-1 font-medium text-slate-400">
              <BookOpen size={13} /> {lessonCount} lessons
            </span>
          )}
        </div>

        <h3 className="min-h-[52px] text-lg font-extrabold leading-snug text-slate-900 group-hover:text-indigo-700">
          {course.title}
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-500">{course.subtitle || course.description}</p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-slate-400">Instructor</p>
            <p className="text-sm font-bold text-slate-700">
              {course.instructorName || course.instructor?.name || "LearnSphere Instructor"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-black text-slate-900">{course.price > 0 ? `₹${course.price}` : "Free"}</p>
            <p className="flex items-center justify-end gap-1 text-xs text-slate-400">
              <Users size={12} /> {(course.studentsCount || 0).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm font-bold text-indigo-600">
          <span>View course</span>
          <ArrowUpRight size={18} />
        </div>
      </div>
    </Link>
  );
}
