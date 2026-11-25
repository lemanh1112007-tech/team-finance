import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

export const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (!token) return next(new ApiError(401, "Not authorized, no token provided"));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const currentUser = await User.findById(decoded.id).select("-password");
    if (!currentUser) return next(new ApiError(401, "User no longer exists"));

    req.user = currentUser;
    next();
  } catch (error) {
    return next(new ApiError(401, "Not authorized, token failed or expired"));
  }
};