
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import User from "../models/User.js";

const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

const publicUser = (user) => ({
  id: user._id,
  code: user.code,
  name: user.name,
  email: user.email,
  role: user.role,
  storeName: user.storeName,
});

export const registerStore = async (req, res) => {
  const { name, email, password, storeName } = req.body;

  if (!name || !email || !password || !storeName) {
    return res.status(400).json({
      success: false,
      message: "Name, email, password and store name are required",
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Password must contain at least 6 characters",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "Email is already registered",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    code: `STR-${randomUUID().slice(0, 8).toUpperCase()}`,
    name,
    email: normalizedEmail,
    password: hashedPassword,
    storeName,
    role: "store",
  });

  const token = generateToken(user);

  return res.status(201).json({
    success: true,
    message: "Store account created successfully",
    token,
    user: publicUser(user),
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  }).select("+password");

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      message: "This account is disabled",
    });
  }

  const token = generateToken(user);

  return res.status(200).json({
    success: true,
    message: "Login successful",
    token,
    user: publicUser(user),
  });
};
