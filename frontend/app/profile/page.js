"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, UserCheck } from "lucide-react";
import { apiRequest, getStoredToken, updateStoredUser } from "@/lib/api";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState({ name: "", email: "", role: "", bio: "", avatar: "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [profileMsg, setProfileMsg] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getStoredToken()) {
      router.push("/login?redirect=/profile");
      return;
    }
    apiRequest("/auth/me")
      .then((d) => {
        if (d.user) setProfile({ ...d.user, bio: d.user.bio || "", avatar: d.user.avatar || "" });
      })
      .catch(() => router.push("/login"));
  }, [router]);

  async function saveProfile(e) {
    e.preventDefault();
    setProfileMsg("");
    setError("");
    try {
      const d = await apiRequest("/auth/profile", {
        method: "PUT",
        body: JSON.stringify({ name: profile.name, bio: profile.bio, avatar: profile.avatar })
      });
      updateStoredUser(d.user);
      setProfileMsg(d.message || "Profile saved.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    setPassMsg("");
    setError("");
    try {
      const d = await apiRequest("/auth/password", {
        method: "PUT",
        body: JSON.stringify(passwords)
      });
      setPassMsg(d.message || "Password updated.");
      setPasswords({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container-shell max-w-3xl py-12">
      <p className="font-bold text-indigo-600">ACCOUNT SETTINGS</p>
      <h1 className="mt-1 text-3xl font-black">Profile &amp; Security</h1>

      {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">{error}</p>}

      <form onSubmit={saveProfile} className="mt-8 space-y-5 rounded-3xl border border-slate-200 bg-white p-7">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <UserCheck className="text-indigo-600" />
          <div>
            <h2 className="font-extrabold">Personal information</h2>
            <p className="text-xs text-slate-500">
              {profile.email} · <span className="uppercase font-bold text-indigo-600">{profile.role}</span>
            </p>
          </div>
        </div>

        <label className="block text-sm font-bold">
          Full name
          <input
            required
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-indigo-500"
          />
        </label>

        <label className="block text-sm font-bold">
          Bio
          <textarea
            rows={3}
            maxLength={500}
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            placeholder="Tell learners or instructors a bit about yourself..."
            className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-indigo-500"
          />
        </label>

        <label className="block text-sm font-bold">
          Avatar URL (optional)
          <input
            value={profile.avatar}
            onChange={(e) => setProfile({ ...profile, avatar: e.target.value })}
            placeholder="https://..."
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-indigo-500"
          />
        </label>

        <button className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700">
          Save profile
        </button>
        {profileMsg && <p className="text-sm font-semibold text-emerald-700">{profileMsg}</p>}
      </form>

      <form onSubmit={savePassword} className="mt-8 space-y-5 rounded-3xl border border-slate-200 bg-white p-7">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <KeyRound className="text-indigo-600" />
          <h2 className="font-extrabold">Change password</h2>
        </div>

        <label className="block text-sm font-bold">
          Current password
          <input
            required
            type="password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-indigo-500"
          />
        </label>

        <label className="block text-sm font-bold">
          New password (min 8 characters)
          <input
            required
            minLength={8}
            type="password"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-indigo-500"
          />
        </label>

        <button className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-600">
          Update password
        </button>
        {passMsg && <p className="text-sm font-semibold text-emerald-700">{passMsg}</p>}
      </form>
    </div>
  );
}
