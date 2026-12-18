"use client";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { apiRequest } from "@/lib/api";
export default function WishlistButton({ courseId }) {
  const [saved,setSaved]=useState(false),[busy,setBusy]=useState(false);
  useEffect(()=>{if(localStorage.getItem("learnsphere_token"))apiRequest("/wishlist").then(d=>setSaved((d.courses||[]).some(c=>c._id===courseId))).catch(()=>{});},[courseId]);
  async function toggle(e){e.preventDefault();e.stopPropagation();if(!localStorage.getItem("learnsphere_token")){window.location.href="/login";return;}setBusy(true);try{const d=await apiRequest(`/wishlist/${courseId}`,{method:"POST"});setSaved(d.saved);}catch(err){window.alert(err.message);}finally{setBusy(false);}}
  return <button type="button" onClick={toggle} disabled={busy} aria-label={saved?"Remove from wishlist":"Add to wishlist"} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-rose-500 shadow-md transition hover:scale-105 disabled:opacity-50"><Heart size={18} fill={saved?"currentColor":"none"}/></button>;
}
