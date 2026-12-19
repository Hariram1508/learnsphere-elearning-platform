import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Course from "../models/Course.js";
import asyncHandler from "../utils/asyncHandler.js";

const createToken = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar || "",
  bio: user.bio || "",
  createdAt: user.createdAt
});

export const register = asyncHandler(async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: "Name, email and password are required." });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must contain at least 8 characters." });
    }
    const safeRole = role === "instructor" ? "instructor" : "student";
    const user = await User.create({ name: name.trim(), email: email.trim(), password, role: safeRole });
    return res.status(201).json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email is already registered." });
    }
    throw error;
  }
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || "").toLowerCase().trim() }).select("+password");
  if (!user || !(await user.comparePassword(password || ""))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  res.json({ token: createToken(user), user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, avatar } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: "User not found." });

  const prevName = user.name;
  if (typeof name === "string" && name.trim()) {
    if (name.trim().length > 80) return res.status(400).json({ message: "Name cannot exceed 80 characters." });
    user.name = name.trim();
  }
  if (typeof bio === "string") {
    if (bio.length > 500) return res.status(400).json({ message: "Bio cannot exceed 500 characters." });
    user.bio = bio.trim();
  }
  if (typeof avatar === "string") {
    user.avatar = avatar.trim();
  }

  await user.save();

  if (user.name !== prevName) {
    await Course.updateMany({ instructor: user._id }, { instructorName: user.name });
  }

  res.json({ user: publicUser(user), message: "Profile updated successfully." });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: "Current password and new password are required." });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ message: "New password must contain at least 8 characters." });
  }
  const user = await User.findById(req.user._id).select("+password");
  if (!user || !(await user.comparePassword(currentPassword))) {
    return res.status(401).json({ message: "Current password is incorrect." });
  }
  user.password = newPassword;
  await user.save();
  res.json({ message: "Password updated successfully." });
});
