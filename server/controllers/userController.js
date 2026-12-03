import bcrypt from "bcryptjs";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

// GET /api/users/me 
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return next(new ApiError(404, "User not found"));
    }

    res.status(200).json({
      success: true,
      message: "Get data successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
// PUT /api/users/me 
export const updateMe = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (typeof name !== "string" || !name.trim()) {
      return next(new ApiError(400, "Name is required"));
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name: name.trim() },
      { new: true, runValidators: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/users/me/password
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return next(new ApiError(400, "Please provide currentPassword and newPassword"));
    }
    if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
      return next(new ApiError(400, "Invalid password format"));
    }
    if (newPassword.length < 6) {
      return next(new ApiError(400, "New password must be at least 6 characters"));
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user) {
      return next(new ApiError(404, "User not found"));
    }

    //kiểm tra mật khẩu hiện tại trước khi cập nhật mật khẩu mới
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return next(new ApiError(400, "Current password is incorrect"));
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};