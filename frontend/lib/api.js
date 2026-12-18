const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function apiRequest(path, options = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("learnsphere_token") : null;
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
  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

export const demoCourses = [
  { _id: "demo-js", title: "The Complete JavaScript Bootcamp", subtitle: "Build real-world apps with modern JavaScript", category: "Development", level: "Beginner", rating: 4.9, ratingCount: 2480, studentsCount: 12400, price: 0, instructorName: "Sarah Johnson", thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900", description: "Go from JavaScript fundamentals to confident application development with practical projects.", whatYouWillLearn: ["Understand modern JavaScript", "Work with APIs and async code", "Build interactive projects"] },
  { _id: "demo-ui", title: "UI/UX Design Masterclass", subtitle: "Design delightful digital products", category: "Design", level: "Intermediate", rating: 4.8, ratingCount: 1820, studentsCount: 8300, price: 0, instructorName: "Sarah Johnson", thumbnail: "https://images.unsplash.com/photo-1558655146-d09347e92766?w=900", description: "Learn research, wireframing, visual systems, and prototyping.", whatYouWillLearn: ["Create user flows", "Build a design system", "Prototype product experiences"] },
  { _id: "demo-data", title: "Data Analytics with Python", subtitle: "Turn raw data into useful insights", category: "Data Science", level: "Intermediate", rating: 4.9, ratingCount: 940, studentsCount: 5100, price: 0, instructorName: "Alex Morgan", thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900", description: "Explore Python, data cleaning, visualization, and storytelling.", whatYouWillLearn: ["Clean datasets", "Explore data visually", "Present insights"] },
  { _id: "demo-business", title: "Productivity & Project Management", subtitle: "Plan better, collaborate smarter", category: "Business", level: "Beginner", rating: 4.7, ratingCount: 710, studentsCount: 3900, price: 0, instructorName: "Alex Morgan", thumbnail: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900", description: "Build practical workflows for planning projects and managing priorities.", whatYouWillLearn: ["Create a project plan", "Manage priorities", "Run team check-ins"] }
];
