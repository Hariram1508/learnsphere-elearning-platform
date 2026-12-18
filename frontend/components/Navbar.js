"use client";
import Link from "next/link";
import { useState } from "react";
import { BookOpen, Menu, Search, X, GraduationCap } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <div className="container-shell flex h-[76px] items-center justify-between gap-5">
        <Link href="/" className="flex items-center gap-2 text-xl font-black tracking-tight text-slate-900">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-600 text-white"><GraduationCap size={23}/></span>
          Learn<span className="text-indigo-600">Sphere</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
          <Link className="hover:text-indigo-600" href="/#explore">Explore</Link>
          <Link className="hover:text-indigo-600" href="/dashboard">My learning</Link>
          <Link className="hover:text-indigo-600" href="/wishlist">Wishlist</Link>
          <Link className="hover:text-indigo-600" href="/teach">Teach on LearnSphere</Link>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link href="/#explore" aria-label="Search courses" className="rounded-full p-2.5 text-slate-600 hover:bg-slate-100"><Search size={19}/></Link>
          <Link href="/login" className="rounded-full px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100">Log in</Link>
          <Link href="/register" className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700">Get started</Link>
        </div>
        <button className="rounded-xl p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>
      </div>
      {open && <div className="border-t border-slate-100 bg-white px-5 py-4 md:hidden">
        <div className="container-shell flex flex-col gap-4 text-sm font-semibold">
          <Link onClick={() => setOpen(false)} href="/#explore">Explore courses</Link>
          <Link onClick={() => setOpen(false)} href="/dashboard">My learning</Link>
          <Link onClick={() => setOpen(false)} href="/wishlist">Wishlist</Link>
          <Link onClick={() => setOpen(false)} href="/teach">Teach on LearnSphere</Link>
          <div className="flex gap-3"><Link href="/login">Log in</Link><Link className="text-indigo-600" href="/register">Create account</Link></div>
        </div>
      </div>}
    </header>
  );
}
