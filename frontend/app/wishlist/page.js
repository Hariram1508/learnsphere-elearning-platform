"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { apiRequest, getStoredToken } from "@/lib/api";
import CourseCard from "@/components/CourseCard";

export default function WishlistPage() {
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getStoredToken()) {
      router.push("/login?redirect=/wishlist");
      return;
    }
    apiRequest("/wishlist")
      .then((d) => setCourses(d.courses || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [router]);

  async function handleToggle(courseId) {
    try {
      await apiRequest(`/wishlist/${courseId}`, { method: "POST" });
      setCourses((old) => old.filter((c) => c._id !== courseId));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="container-shell py-14">
      <div className="flex items-center gap-3">
        <Heart className="text-rose-500" size={28} />
        <h1 className="text-3xl font-black">My wishlist</h1>
      </div>
      <p className="mt-2 text-slate-500">Your saved courses, all in one place.</p>
      {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}

      {loading ? (
        <p className="mt-8 text-sm text-slate-400">Loading your saved courses…</p>
      ) : courses.length ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((c) => (
            <div key={c._id} className="flex flex-col">
              <CourseCard course={c} wishlisted onWishlistToggle={handleToggle} />
              <button
                type="button"
                onClick={() => handleToggle(c._id)}
                className="mt-2.5 self-start text-xs font-bold text-rose-600 hover:underline"
              >
                Remove from wishlist
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-xl font-black">Your wishlist is empty</h2>
          <p className="mt-2 text-sm text-slate-500">Save courses from Explore to find them here.</p>
          <Link href="/#explore" className="mt-5 inline-block rounded-full bg-indigo-600 px-6 py-3 text-sm font-bold text-white">
            Explore courses
          </Link>
        </div>
      )}
    </div>
  );
}
