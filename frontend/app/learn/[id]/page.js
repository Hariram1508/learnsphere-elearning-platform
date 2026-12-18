"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, PlayCircle } from "lucide-react";
import { apiRequest } from "@/lib/api";
export default function LearnPage(){
 const {id}=useParams();const [enrollment,setEnrollment]=useState(null);const [active,setActive]=useState(null);const [error,setError]=useState("");
 useEffect(()=>{apiRequest("/enrollments/my").then(d=>{const found=d.enrollments.find(x=>x.course?._id===id);setEnrollment(found||null);if(found){const first=found.course.sections?.[0]?.lessons?.[0];setActive(first||null);}}).catch(e=>setError(e.message));},[id]);
 async function complete(){if(!active)return;try{const d=await apiRequest(`/enrollments/${id}/progress`,{method:"PATCH",body:JSON.stringify({lessonId:active._id})});setEnrollment({...enrollment,...d.enrollment});}catch(e){setError(e.message);}}
 if(error)return <div className="container-shell py-24 text-center"><p className="text-rose-600">{error}</p><Link href="/login" className="mt-4 inline-block text-indigo-600">Log in</Link></div>;
 if(!enrollment)return <div className="container-shell py-24 text-center text-slate-500">Loading your course…</div>;
 const lessons=enrollment.course.sections?.flatMap(s=>s.lessons)||[];
 return <div className="container-shell py-10"><Link href="/dashboard" className="text-sm font-bold text-indigo-600">← Back to My Learning</Link><h1 className="mt-4 text-3xl font-black">{enrollment.course.title}</h1><div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]"><div className="overflow-hidden rounded-3xl bg-slate-950"><div className="grid min-h-[380px] place-items-center bg-gradient-to-br from-slate-900 to-indigo-950 p-8 text-center text-white"><div><PlayCircle className="mx-auto h-16 w-16 text-indigo-300"/><h2 className="mt-5 text-2xl font-black">{active?.title||"Course lesson"}</h2><p className="mt-2 text-sm text-slate-300">Connect your licensed video URL to enable real playback.</p></div></div><div className="flex items-center justify-between p-5 text-white"><span className="text-sm text-slate-300">Progress: {enrollment.progress}%</span><button onClick={complete} className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-bold">Mark lesson complete</button></div></div><aside className="rounded-3xl border border-slate-200 bg-white p-5"><h3 className="font-black">Course lessons</h3><div className="mt-4 space-y-2">{lessons.map((lesson,i)=><button key={lesson._id||i} onClick={()=>setActive(lesson)} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left text-sm ${active?._id===lesson._id?"bg-indigo-50 text-indigo-700":"hover:bg-slate-50"}`}><PlayCircle size={17}/><span className="flex-1">{lesson.title}</span>{enrollment.completedLessons.includes(lesson._id)&&<CheckCircle2 size={16} className="text-emerald-500"/>}</button>)}</div></aside></div></div>;
}
