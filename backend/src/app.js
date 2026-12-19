import express from "express";
import cors from "cors";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import enrollmentRoutes from "./routes/enrollmentRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();
app.set("trust proxy", 1);

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((v) => v.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const clean = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes(clean)) return callback(null, true);
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true
  })
);
app.use(express.json({ limit: "2mb" }));
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 500 }));
app.get("/", (_req, res) => res.json({ status: "ok", service: "LearnSphere API", health: "/api/health" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "LearnSphere API" }));
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", communityRoutes);
app.use((req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` }));
app.use((err, _req, res, _next) => {
  if (err.message && err.message.startsWith("CORS blocked")) {
    return res.status(403).json({ message: err.message });
  }
  if (err.name === "ValidationError") {
    const firstMsg = Object.values(err.errors || {})[0]?.message || "Invalid input data.";
    return res.status(400).json({ message: firstMsg });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid resource identifier." });
  }
  console.error(err);
  res.status(500).json({ message: "Server error. Please try again." });
});

export default app;
