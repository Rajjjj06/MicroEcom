import User from "../models/Users.js";
import { asyncHandler } from "../middlewares/handler.js";
import { generateToken } from "../utils/jwt.js";
import bcrypt from "bcrypt";

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ error: "User already exists" });
  }
  const user = new User({ name, email, password });
  await user.save();
  const token = generateToken({ id: user._id, role: user.role });
  res.cookie("token", token, {
    httpOnly: true,
    secure: false,
    sameSite: "strict",
  });
  res.status(201).json({ message: "User registered successfully" });
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(400).json({ error: "Invalid credentials" });
  }
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ error: "Invalid credentials" });
  }
  const token = generateToken({ id: user._id, role: user.role });
  res.cookie("token", token, {
    httpOnly: true,
    secure: false,
    sameSite: "strict",
  });
  res.json({ message: "Login successful" });
});

export const logoutUser = asyncHandler(async (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logout successful" });
});

export const getProfile = asyncHandler(async (req, res) => {
  const userId = req.headers["x-user-id"]; // ← from gateway header
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const user = await User.findById(userId).select("-password");
  res.json(user);
});

export const googleLogin = asyncHandler(async (req, res) => {
  const token = generateToken({ id: req.user._id, role: req.user.role });
  res.cookie("token", token, {
    httpOnly: true,
    secure: false,
    sameSite: "strict",
  });
  res.json({ message: "Google login successful" });
});
