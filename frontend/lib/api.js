const rawApi = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").trim().replace(/\/+$/, "");
const API = rawApi.endsWith("/api") ? rawApi : `${rawApi}/api`;
export const AUTH_EVENT = "learnsphere-auth-change";

export const CATEGORIES = ["All", "Development", "Design", "Data Science", "Business", "Marketing"];

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("learnsphere_token");
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("learnsphere_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuthSession(token, user) {
  if (typeof window === "undefined") return;
  localStorage.setItem("learnsphere_token", token);
  localStorage.setItem("learnsphere_user", JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function updateStoredUser(user) {
  if (typeof window === "undefined") return;
  localStorage.setItem("learnsphere_user", JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("learnsphere_token");
  localStorage.removeItem("learnsphere_user");
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    },
    cache: "no-store"
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong");
    error.status = response.status;
    throw error;
  }
  return data;
}

export const demoCourses = [
  {
    _id: "demo-js",
    title: "The Complete JavaScript Bootcamp",
    subtitle: "Build real-world apps with modern JavaScript ES6+, async APIs, and DOM mastery",
    category: "Development",
    level: "Beginner",
    rating: 4.9,
    ratingCount: 2480,
    studentsCount: 12400,
    price: 0,
    instructorName: "Sarah Johnson",
    thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900",
    description: "Go from JavaScript fundamentals to confident application development with practical projects.",
    whatYouWillLearn: ["Understand modern JavaScript", "Work with APIs and async code", "Build interactive projects"],
    requirements: ["A computer with any modern browser", "No prior programming experience required"],
    sections: [
      {
        title: "Getting Started",
        lessons: [
          {
            _id: "demo-js-1",
            title: "Welcome to the Bootcamp",
            duration: "04:20",
            contentType: "video",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
            isPreview: true
          },
          {
            _id: "demo-js-2",
            title: "Variables & Closures Explained",
            duration: "10:15",
            contentType: "article",
            articleContent: "Use const by default and let for values that change. Block scope keeps code predictable.",
            isPreview: true
          }
        ]
      }
    ]
  },
  {
    _id: "demo-ui",
    title: "UI/UX Design Masterclass",
    subtitle: "Design delightful digital products from wireframes to polished design systems",
    category: "Design",
    level: "Intermediate",
    rating: 4.8,
    ratingCount: 1820,
    studentsCount: 8300,
    price: 499,
    instructorName: "Sarah Johnson",
    thumbnail: "https://images.unsplash.com/photo-1558655146-d09347e92766?w=900",
    description: "Learn research, wireframing, visual systems, and prototyping.",
    whatYouWillLearn: ["Create user flows", "Build a design system", "Prototype product experiences"],
    requirements: ["No prior design experience required"]
  },
  {
    _id: "demo-data",
    title: "Data Analytics with Python",
    subtitle: "Turn raw datasets into clear, actionable visual insights",
    category: "Data Science",
    level: "Intermediate",
    rating: 4.9,
    ratingCount: 940,
    studentsCount: 5100,
    price: 799,
    instructorName: "Sarah Johnson",
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900",
    description: "Explore Python, data cleaning, visualization, and storytelling.",
    whatYouWillLearn: ["Clean datasets", "Explore data visually", "Present insights"],
    requirements: ["Basic computer skills"]
  },
  {
    _id: "demo-business",
    title: "Productivity & Project Management",
    subtitle: "Plan better, collaborate smarter, and deliver projects on time",
    category: "Business",
    level: "Beginner",
    rating: 4.7,
    ratingCount: 710,
    studentsCount: 3900,
    price: 0,
    instructorName: "Sarah Johnson",
    thumbnail: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900",
    description: "Build practical workflows for planning projects and managing priorities.",
    whatYouWillLearn: ["Create a project plan", "Manage priorities", "Run team check-ins"],
    requirements: ["A willingness to learn"]
  }
];
