"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiRequest, setAuthSession } from "@/lib/api";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await apiRequest("/auth/login", { method: "POST", body: JSON.stringify(form) });
      setAuthSession(data.token, data.user);
      router.push(redirect);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function fillDemo(email) {
    setForm({ email, password: "Learn123!" });
    setError("");
  }

  return (
    <div className="container-shell grid min-h-[75vh] place-items-center py-14">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60">
        <form onSubmit={submit}>
          <p className="font-bold text-indigo-600">WELCOME BACK</p>
          <h1 className="mt-2 text-3xl font-black">Log in to learn</h1>
          <p className="mt-2 text-sm text-slate-500">Continue where you left off.</p>

          <label className="mt-7 block text-sm font-bold">
            Email
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-indigo-500"
            />
          </label>
          <label className="mt-4 block text-sm font-bold">
            Password
            <input
              required
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-indigo-500"
            />
          </label>

          {error && <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{error}</p>}

          <button
            disabled={busy}
            className="mt-6 w-full rounded-xl bg-indigo-600 py-3.5 font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? "Logging in…" : "Log in"}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Quick demo accounts (seeded)</p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemo("student@learnsphere.dev")}
              className="rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-600"
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => fillDemo("instructor@learnsphere.dev")}
              className="rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-600"
            >
              Instructor
            </button>
            <button
              type="button"
              onClick={() => fillDemo("admin@learnsphere.dev")}
              className="rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-600"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-sm text-slate-500">
          New to LearnSphere?{" "}
          <Link href="/register" className="font-bold text-indigo-600">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container-shell py-20 text-center text-slate-400">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
