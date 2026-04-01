import { getToken } from "../config/token.js";
import bcrypt from "bcrypt";
import UserModel from "../models/User.Models.js";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: "none",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// Google OAuth signup
export const GoogleRegister = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ message: "All fields required" });
    }

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const user = await UserModel.create({ name, email, phone });
    const token = await getToken(user._id);

    res.cookie("token", token, COOKIE_OPTIONS);

    return res.status(201).json({
      message: "Account created successfully",
      user
    });
  } catch (error) {
    console.error("Registration error:", error.message);
    return res.status(500).json({ message: "Registration failed" });
  }
};

// Google OAuth login
export const GoogleLogin = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email required" });
    }

    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const token = await getToken(user._id);
    res.cookie("token", token, COOKIE_OPTIONS);

    return res.status(200).json({
      message: "Login successful",
      user
    });
  } catch (error) {
    return res.status(500).json({ message: "Login failed" });
  }
};

// Manual signup
export const Register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await UserModel.create({
      name,
      email,
      phone,
      password: hashedPassword
    });

    const token = await getToken(user._id);
    res.cookie("token", token, COOKIE_OPTIONS);

    return res.status(201).json({
      message: "Account created successfully",
      user
    });
  } catch (error) {
    return res.status(500).json({ message: "Registration failed" });
  }
};

// Manual login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.password) {
      return res.status(400).json({ message: "Please use Google login" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Incorrect password" });
    }

    const token = await getToken(user._id);
    res.cookie("token", token, COOKIE_OPTIONS);

    return res.status(200).json({
      message: "Login successful",
      user
    });
  } catch (error) {
    return res.status(500).json({ message: "Login failed" });
  }
};

// Logout user
export const logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });
    return res.status(200).json({ success: true, message: "Logged out" });
  } catch (error) {
    return res.status(500).json({ message: "Logout failed" });
  }
};

// Update theme preference
export const updateTheme = async (req, res) => {
  try {
    const userId = req.userId;
    const { theme } = req.body;

    const validThemes = ["light", "dark"];
    if (!validThemes.includes(theme)) {
      return res.status(400).json({ success: false, message: "Invalid theme" });
    }

    const user = await UserModel.findByIdAndUpdate(
      userId,
      { theme },
      { new: true }
    ).select("theme");

    return res.json({
      success: true,
      message: "Theme updated",
      theme: user.theme,
    });
  } catch (error) {
    console.error("Theme update error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to update theme" });
  }
};