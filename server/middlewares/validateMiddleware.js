import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";

export const validateObjectId = (req, res, next) => {
  const { id } = req.params;
  if (id && !mongoose.Types.ObjectId.isValid(id)) {
    return next(new ApiError(400, "Invalid ID format"));
  }
  next();
};