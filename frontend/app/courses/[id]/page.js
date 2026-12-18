"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, Clock3, Globe2, PlayCircle, Star, Users } from "lucide-react";
import { apiRequest, demoCourses } from "@/lib/api";
import ReviewsPanel from "@/components/ReviewsPanel";

export default function CourseDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [course, setCourse] = useState(demoCourses.find(c=>c._id===id) || null);
  const [message, setMessage] = useState("");
  useEffect(() => { apiRequest(`/courses/${id}`).then(data=>setCourse(data.course)).catch(()=>{}); }, [id]);
  async function handleEnroll() {
    try {
      await apiRequest(`/enrollments/${id}`, { method: "POST" });
      setMessage("You are enrolled! Open My Learning to continue.");
    } catch (error) {
      if (error.message.toLowerCase().includes("log in")) router.push("/login");
      else setMessage(error.message);
    }
  }
  if (!course) return <div className="container-shell py-24 text-center"><h1 className="text-2xl font-black">Course not found</h1><Link href="/" className="mt-4 inline-block text-indigo-600">Back to courses</Link></div>;
  const sections = course.sections || [{ title: "Getting started", lessons: [{ _id: "preview-1", title: "Welcome to the course", duration: "05:00", isPreview: true }, { _id: "preview-2", title: "Your learning roadmap", duration: "08:00" }] }];
  return <div className="bg-white">
    <section className="bg-slate-950 py-14 text-white"><div className="container-shell grid gap-10 lg:grid-cols-[1fr_380px]"><div><div className="mb-5 flex gap-2 text-sm text-indigo-300"><Link href="/">Home</Link><span>/</span><span>{course.category}</span></div><span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-200">{course.category} · {course.level}</span><h1 className="mt-5 max-w-3xl text-4xl font-black leading-tight sm:text-5xl">{course.title}</h1><p className="mt-4 max-w-2xl text-lg text-slate-300">{course.subtitle || course.description}</p><div className="mt-6 flex flex-wrap gap-5 text-sm text-slate-300"><span className="flex items-center gap-1 text-amber-300"><Star size={16} fill="currentColor"/> {course.rating || "4.8"} rating</span><span className="flex items-center gap-1"><Users size={16}/> {(course.studentsCount||0).toLocaleString()} learners</span><span className="flex items-center gap-1"><Globe2 size={16}/> {course.language || "English"}</span></div><p className="mt-6 text-sm text-slate-300">Created by <strong className="text-white">{course.instructorName || course.instructor?.name || "LearnSphere Instructor"}</strong></p></div><div className="overflow-hidden rounded-3xl bg-white text-slate-900 shadow-2xl"><img src={course.thumbnail} alt="" className="h-52 w-full object-cover"/><div className="p-6"><p className="text-3xl font-black">{course.price>0?`₹${course.price}`:"Free"}</p><button onClick={handleEnroll} className="mt-5 w-full rounded-xl bg-indigo-600 py-3.5 font-bold text-white hover:bg-indigo-700">Enroll now</button>{message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}<p className="mt-4 text-center text-xs text-slate-400">Demo enrollment · No payment is collected</p><div className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600"><p className="flex items-center gap-2"><PlayCircle size={16}/> On-demand video lessons</p><p className="flex items-center gap-2"><Clock3 size={16}/> Learn at your own pace</p><p className="flex items-center gap-2"><CheckCircle2 size={16}/> Progress tracking</p></div></div></div></div></section>
    <section className="container-shell grid gap-12 py-14 lg:grid-cols-[1fr_380px]"><div><h2 className="text-2xl font-black">What you&apos;ll learn</h2><div className="mt-5 grid gap-3 sm:grid-cols-2">{(course.whatYouWillLearn||["Build practical skills","Learn from guided lessons","Apply concepts in projects"]).map(item=><p key={item} className="flex gap-2 text-sm text-slate-600"><CheckCircle2 size={18} className="shrink-0 text-emerald-500"/>{item}</p>)}</div><h2 className="mt-12 text-2xl font-black">Course content</h2><div className="mt-5 space-y-3">{sections.map((section,i)=><div key={section._id||i} className="rounded-2xl border border-slate-200 p-5"><div className="flex items-center justify-between gap-3"><h3 className="font-extrabold">{section.title}</h3><span className="text-xs text-slate-400">{section.lessons?.length||0} lessons</span></div><div className="mt-4 space-y-3">{section.lessons?.map((lesson,j)=><div key={lesson._id||j} className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm"><span className="flex items-center gap-2 text-slate-600"><PlayCircle size={16} className="text-indigo-500"/>{lesson.title}</span><span className="text-xs text-slate-400">{lesson.duration}</span></div>)}</div></div>)}</div></div><aside className="h-fit rounded-3xl bg-indigo-50 p-6"><h3 className="text-lg font-black">Requirements</h3><ul className="mt-4 list-inside list-disc space-y-2 text-sm text-slate-600">{(course.requirements||["A computer and internet connection","Curiosity to learn"]).map(x=><li key={x}>{x}</li>)}</ul><p className="mt-7 text-sm leading-6 text-slate-600">Start learning today and take the next step toward your goals.</p></aside><div className="lg:col-span-2"><ReviewsPanel courseId={id}/></div></section>
  </div>;
}
