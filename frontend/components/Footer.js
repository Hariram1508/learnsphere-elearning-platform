import Link from "next/link";
import { GraduationCap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white print:hidden">
      <div className="container-shell flex flex-col justify-between gap-6 py-10 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 font-black text-slate-900">
            <GraduationCap className="text-indigo-600" /> LearnSphere
          </div>
          <p className="mt-2 text-sm text-slate-500">Learn something meaningful. Every day.</p>
        </div>
        <div className="flex flex-wrap gap-5 text-sm text-slate-500">
          <Link className="hover:text-indigo-600" href="/#explore">Explore</Link>
          <Link className="hover:text-indigo-600" href="/dashboard">My learning</Link>
          <Link className="hover:text-indigo-600" href="/teach">Teach</Link>
          <Link className="hover:text-indigo-600" href="/profile">Profile</Link>
        </div>
        <p className="text-xs text-slate-400">© {new Date().getFullYear()} LearnSphere. Built for learning.</p>
      </div>
    </footer>
  );
}
