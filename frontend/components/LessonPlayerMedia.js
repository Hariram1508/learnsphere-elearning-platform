"use client";
import { BookOpen, FileText, PlayCircle } from "lucide-react";

function getEmbedUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith("/embed/")) return url;
    }
    if (parsed.hostname === "youtu.be") {
      const id = parsed.pathname.slice(1);
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (parsed.hostname.includes("vimeo.com")) {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    return null;
  }
  return null;
}

export default function LessonPlayerMedia({ lesson }) {
  if (!lesson) {
    return (
      <div className="grid min-h-[380px] place-items-center bg-slate-950 p-8 text-center text-white">
        <div>
          <PlayCircle className="mx-auto h-14 w-14 text-indigo-400" />
          <p className="mt-4 text-lg font-bold">Select a lesson to begin</p>
        </div>
      </div>
    );
  }

  if (lesson.contentType === "article") {
    return (
      <div className="min-h-[380px] bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-8 text-white sm:p-10">
        <div className="mx-auto max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-200">
            <FileText size={14} /> Reading Lesson · {lesson.duration || "05:00"}
          </span>
          <h2 className="mt-4 text-2xl font-black sm:text-3xl">{lesson.title}</h2>
          <div className="mt-6 space-y-4 whitespace-pre-line text-sm leading-7 text-slate-200 sm:text-base">
            {lesson.articleContent || "No reading notes have been added to this lesson yet."}
          </div>
        </div>
      </div>
    );
  }

  const embedUrl = getEmbedUrl(lesson.videoUrl);
  if (embedUrl) {
    return (
      <div className="aspect-video w-full bg-black">
        <iframe
          src={embedUrl}
          title={lesson.title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (lesson.videoUrl) {
    return (
      <div className="aspect-video w-full bg-black">
        <video key={lesson._id || lesson.videoUrl} controls className="h-full w-full" src={lesson.videoUrl}>
          Your browser does not support HTML5 video playback.
        </video>
      </div>
    );
  }

  return (
    <div className="grid min-h-[380px] place-items-center bg-gradient-to-br from-slate-900 to-indigo-950 p-8 text-center text-white">
      <div className="max-w-lg">
        <BookOpen className="mx-auto h-14 w-14 text-indigo-300" />
        <h2 className="mt-5 text-2xl font-black">{lesson.title}</h2>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          {lesson.articleContent || "No video URL is attached to this lesson yet. Instructors can add an MP4, YouTube, or Vimeo URL in Instructor Studio."}
        </p>
      </div>
    </div>
  );
}
