"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { apiRequest, getStoredToken } from "@/lib/api";

export default function WishlistButton({ courseId, initialSaved = false, onToggle }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);

  const isSaved = onToggle ? initialSaved : saved;

  async function toggle(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!getStoredToken()) {
      router.push(`/login?redirect=/courses/${courseId}`);
      return;
    }
    setBusy(true);
    try {
      const data = await apiRequest(`/wishlist/${courseId}`, { method: "POST" });
      if (onToggle) onToggle(courseId, data.saved);
      else setSaved(data.saved);
    } catch {
      // handled silently or via caller
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
      className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-rose-500 shadow-md transition hover:scale-105 disabled:opacity-50"
    >
      <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
    </button>
  );
}
