"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronDown,
  GraduationCap,
  Heart,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  X
} from "lucide-react";
import { AUTH_EVENT, apiRequest, clearAuthSession, getStoredToken, getStoredUser, updateStoredUser } from "@/lib/api";

export default function Navbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const sync = () => setUser(getStoredUser());
    sync();

    if (getStoredToken()) {
      apiRequest("/auth/me")
        .then((d) => {
          if (d.user) updateStoredUser(d.user);
        })
        .catch((err) => {
          if (err.status === 401) clearAuthSession();
        });
    }

    window.addEventListener(AUTH_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(AUTH_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleLogout() {
    clearAuthSession();
    setMenuOpen(false);
    setOpen(false);
    router.push("/");
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "LS";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl print:hidden">
      <div className="container-shell flex h-[76px] items-center justify-between gap-5">
        <Link href="/" className="flex items-center gap-2 text-xl font-black tracking-tight text-slate-900">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
            <GraduationCap size={23} />
          </span>
          Learn<span className="text-indigo-600">Sphere</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex">
          <Link className="transition hover:text-indigo-600" href="/#explore">Explore</Link>
          <Link className="transition hover:text-indigo-600" href="/dashboard">My learning</Link>
          <Link className="transition hover:text-indigo-600" href="/wishlist">Wishlist</Link>
          <Link className="transition hover:text-indigo-600" href="/teach">
            {user?.role === "instructor" ? "Instructor Studio" : "Teach on LearnSphere"}
          </Link>
          {user?.role === "admin" && (
            <Link className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700" href="/admin">
              <ShieldCheck size={15} /> Admin
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/#explore" aria-label="Search courses" className="rounded-full p-2.5 text-slate-600 hover:bg-slate-100">
            <Search size={19} />
          </Link>

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-bold text-slate-800 shadow-sm transition hover:border-indigo-200"
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-600 text-xs font-black text-white">
                    {initials}
                  </span>
                )}
                <span className="max-w-[120px] truncate">{user.name.split(" ")[0]}</span>
                <ChevronDown size={15} className="text-slate-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white py-2 shadow-xl shadow-slate-200/70">
                  <div className="border-b border-slate-100 px-4 py-2.5">
                    <p className="truncate text-sm font-extrabold text-slate-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-bold uppercase text-indigo-600">
                      {user.role}
                    </span>
                  </div>
                  <Link onClick={() => setMenuOpen(false)} href="/dashboard" className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    <BookOpen size={16} className="text-indigo-500" /> My learning
                  </Link>
                  <Link onClick={() => setMenuOpen(false)} href="/wishlist" className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    <Heart size={16} className="text-rose-500" /> Wishlist
                  </Link>
                  {(user.role === "instructor" || user.role === "admin") && (
                    <Link onClick={() => setMenuOpen(false)} href="/teach" className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                      <Sparkles size={16} className="text-amber-500" /> Instructor Studio
                    </Link>
                  )}
                  {user.role === "admin" && (
                    <Link onClick={() => setMenuOpen(false)} href="/admin" className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                      <ShieldCheck size={16} className="text-indigo-600" /> Admin Panel
                    </Link>
                  )}
                  <Link onClick={() => setMenuOpen(false)} href="/profile" className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    <Settings size={16} className="text-slate-500" /> Profile &amp; Security
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut size={16} /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="rounded-full px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100">
                Log in
              </Link>
              <Link href="/register" className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700">
                Get started
              </Link>
            </>
          )}
        </div>

        <button className="rounded-xl p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-5 py-4 md:hidden">
          <div className="container-shell flex flex-col gap-3.5 text-sm font-semibold">
            <Link onClick={() => setOpen(false)} href="/#explore">Explore courses</Link>
            <Link onClick={() => setOpen(false)} href="/dashboard">My learning</Link>
            <Link onClick={() => setOpen(false)} href="/wishlist">Wishlist</Link>
            <Link onClick={() => setOpen(false)} href="/teach">
              {user?.role === "instructor" ? "Instructor Studio" : "Teach on LearnSphere"}
            </Link>
            {user?.role === "admin" && (
              <Link onClick={() => setOpen(false)} href="/admin" className="text-indigo-600">Admin Panel</Link>
            )}
            {user ? (
              <>
                <Link onClick={() => setOpen(false)} href="/profile">Profile &amp; Security ({user.name.split(" ")[0]})</Link>
                <button type="button" onClick={handleLogout} className="text-left font-bold text-rose-600">
                  Log out
                </button>
              </>
            ) : (
              <div className="flex gap-4 pt-1">
                <Link onClick={() => setOpen(false)} href="/login">Log in</Link>
                <Link onClick={() => setOpen(false)} className="text-indigo-600" href="/register">Create account</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
