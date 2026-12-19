"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Award, CheckCircle2, Printer } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function CertificatePage() {
  const { id } = useParams();
  const [cert, setCert] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest(`/enrollments/${id}/certificate`)
      .then((d) => setCert(d.certificate))
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return (
      <div className="container-shell py-24 text-center">
        <p className="font-semibold text-rose-600">{error}</p>
        <Link href={`/learn/${id}`} className="mt-4 inline-block font-bold text-indigo-600 hover:underline">
          ← Return to course
        </Link>
      </div>
    );
  }

  if (!cert) {
    return <div className="container-shell py-24 text-center text-slate-500">Generating your certificate…</div>;
  }

  return (
    <div className="container-shell max-w-4xl py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link href={`/learn/${id}`} className="text-sm font-bold text-indigo-600 hover:underline">
          ← Back to course
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700"
        >
          <Printer size={16} /> Print / Save as PDF
        </button>
      </div>

      <div className="relative overflow-hidden rounded-[32px] border-8 border-indigo-50 bg-white p-10 text-center shadow-2xl sm:p-16">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-indigo-600 text-white">
          <Award size={34} />
        </div>
        <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.3em] text-indigo-600">
          LearnSphere Certificate of Completion
        </p>
        <p className="mt-6 text-sm text-slate-500">This certifies that</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">{cert.studentName}</h1>
        <p className="mt-5 text-sm text-slate-500">has successfully completed all {cert.totalLessons} lessons of</p>
        <h2 className="mt-2 text-2xl font-extrabold text-indigo-700 sm:text-3xl">{cert.courseTitle}</h2>
        <p className="mt-2 text-xs font-semibold text-slate-400">
          {cert.courseCategory} · {cert.courseLevel}
        </p>

        <div className="mt-12 grid gap-6 border-t border-slate-200 pt-8 text-left sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-400">Instructor</p>
            <p className="mt-1 font-extrabold text-slate-900">{cert.instructorName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Completed on</p>
            <p className="mt-1 font-extrabold text-slate-900">{new Date(cert.completedAt).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Certificate ID</p>
            <p className="mt-1 flex items-center gap-1 font-mono text-xs font-bold text-emerald-700">
              <CheckCircle2 size={14} /> {cert.certificateId}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
