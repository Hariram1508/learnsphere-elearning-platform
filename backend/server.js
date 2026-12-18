import dotenv from "dotenv";
dotenv.config();
import app from "./src/app.js";
import connectDB from "./src/config/db.js";

const PORT = process.env.PORT || 5000;
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
  console.error("JWT_SECRET is missing or too short. Set a random secret of at least 24 characters in backend/.env.");
  process.exit(1);
}
connectDB()
  .then(() => app.listen(PORT, () => console.log(`LearnSphere API running on ${PORT}`)))
  .catch((error) => {
    console.error("Database startup failed:", error.message);
    process.exit(1);
  });
