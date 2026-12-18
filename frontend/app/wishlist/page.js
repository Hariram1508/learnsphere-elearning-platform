"use client";
import { useEffect,useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { apiRequest } from "@/lib/api";
import CourseCard from "@/components/CourseCard";
export default function WishlistPage(){
 const [courses,setCourses]=useState([]),[error,setError]=useState("");
 useEffect(()=>{apiRequest("/wishlist").then(d=>setCourses(d.courses||[])).catch(e=>setError(e.message));},[]);
 async function remove(id){try{await apiRequest(`/wishlist/${id}`,{method:"POST"});setCourses(old=>old.filter(c=>c._id!==id));}catch(e){setError(e.message);}}
 return <div className="container-shell py-14"><div className="flex items-center gap-3"><Heart className="text-rose-500" size={28}/><h1 className="text-3xl font-black">My wishlist</h1></div><p className="mt-2 text-slate-500">Your saved courses, all in one place.</p>{error&&<p className="mt-4 text-sm text-rose-600">{error}</p>}{courses.length?<div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{courses.map(c=><div key={c._id}><CourseCard course={c}/><button onClick={()=>remove(c._id)} className="mt-2 text-sm font-bold text-rose-600">Remove from wishlist</button></div>)}</div>:<div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center"><h2 className="text-xl font-black">Your wishlist is empty</h2><p className="mt-2 text-sm text-slate-500">Save courses from Explore to find them here.</p><Link href="/#explore" className="mt-5 inline-block rounded-full bg-indigo-600 px-6 py-3 text-sm font-bold text-white">Explore courses</Link></div>}</div>;
}
