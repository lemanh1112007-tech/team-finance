import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return next(new ApiError(400, "Provide all fields"));

    const existingUser = await User.findOne({ email });
    if (existingUser) return next(new ApiError(409, "Email already registered"));

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashedPassword });
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: { user: { _id: user._id, name: user.name, email: user.email }, token: generateToken(user._id) },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return next(new ApiError(400, "Provide email and password"));

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return next(new ApiError(401, "Invalid email or password"));
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: { user: { _id: user._id, name: user.name, email: user.email }, token: generateToken(user._id) },
    });
  } catch (error) {
    next(error);
  }
};