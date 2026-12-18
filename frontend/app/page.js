import Link from "next/link";
import { ArrowRight, BadgeCheck, BookOpenCheck, PlayCircle, Sparkles, Trophy, Users } from "lucide-react";
import CourseExplorer from "@/components/CourseExplorer";

export default function Home() {
  return <>
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50">
      <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-violet-200/50 blur-3xl"/>
      <div className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-sky-200/50 blur-3xl"/>
      <div className="container-shell relative grid min-h-[590px] items-center gap-12 py-16 lg:grid-cols-[1.05fr_.95fr]">
        <div className="fade-up">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-sm font-bold text-indigo-700 shadow-sm"><Sparkles size={16}/> Learning that moves you forward</div>
          <h1 className="max-w-2xl text-5xl font-black leading-[1.08] tracking-tight text-slate-950 sm:text-6xl">Make your next skill your <span className="text-indigo-600">superpower.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">Learn from passionate instructors, build practical skills, and make progress at your own pace.</p>
          <div className="mt-9 flex flex-wrap gap-3"><Link href="#explore" className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-7 py-4 font-bold text-white shadow-xl shadow-indigo-200 transition hover:-translate-y-1 hover:bg-indigo-700">Explore courses <ArrowRight size={18}/></Link><Link href="/teach" className="rounded-full border border-slate-200 bg-white px-7 py-4 font-bold text-slate-700 hover:border-indigo-200 hover:text-indigo-600">Become an instructor</Link></div>
          <div className="mt-10 flex flex-wrap gap-6 text-sm font-semibold text-slate-500"><span className="flex items-center gap-2"><BadgeCheck className="text-emerald-500" size={18}/> Learn at your pace</span><span className="flex items-center gap-2"><PlayCircle className="text-indigo-500" size={18}/> Practical lessons</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[510px]">
          <div className="animate-float relative rounded-[34px] border border-white bg-white/70 p-4 shadow-2xl shadow-indigo-100 backdrop-blur-xl">
            <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1100" alt="Students learning together" className="h-[340px] w-full rounded-[26px] object-cover"/>
            <div className="absolute -bottom-7 -left-7 hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:block"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><Trophy/></div><div><p className="font-black text-slate-900">Keep growing</p><p className="text-xs text-slate-500">One lesson at a time</p></div></div></div>
            <div className="absolute -right-5 top-9 hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:block"><div className="flex items-center gap-2 text-indigo-600"><BookOpenCheck/><span className="font-black text-slate-900">Learn daily</span></div><p className="mt-1 text-xs text-slate-500">Build a lasting habit</p></div>
          </div>
        </div>
      </div>
    </section>
    <section className="container-shell -mt-1 grid grid-cols-2 gap-3 py-8 md:grid-cols-4">
      {[["10K+","Learners inspired",Users],["120+","Expert-led lessons",BookOpenCheck],["4.9/5","Learner satisfaction",Trophy],["Anytime","Learn at your pace",PlayCircle]].map(([value,label,Icon])=><div key={label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><Icon className="mb-3 text-indigo-600"/><p className="text-2xl font-black text-slate-900">{value}</p><p className="mt-1 text-xs font-medium text-slate-500">{label}</p></div>)}
    </section>
    <CourseExplorer/>
    <section className="container-shell pb-8"><div className="overflow-hidden rounded-[32px] bg-slate-950 px-8 py-12 text-white sm:px-14"><div className="grid items-center gap-8 md:grid-cols-[1fr_auto]"><div><p className="font-bold text-indigo-300">SHARE WHAT YOU KNOW</p><h2 className="mt-3 text-3xl font-black">Teach the next generation of curious minds.</h2><p className="mt-3 max-w-xl text-slate-300">Create a course, share your experience, and help learners reach their goals.</p></div><Link href="/teach" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-slate-900 hover:bg-indigo-50">Start teaching <ArrowRight size={18}/></Link></div></div></section>
  </>;
}
