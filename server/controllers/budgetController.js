import Budget from "../models/Budget.js";
import ApiError from "../utils/ApiError.js";

// 1. Lấy danh sách ngân sách của user
export const getBudgets = async (req, res, next) => {
  try {
    const budgets = await Budget.find({ user: req.user._id })
      .populate("category", "name type icon")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Budgets fetched successfully",
      data: budgets,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Tạo ngân sách mới 
export const createBudget = async (req, res, next) => {
  try {
    const { category, limit, month, year } = req.body;

    if (!category || !limit || !month || !year) {
      return next(new ApiError(400, "Please provide category ID, limit, month, and year"));
    }

    const existingBudget = await Budget.findOne({
      user: req.user._id,
      category,
      month: Number(month),
      year: Number(year),
    });

    if (existingBudget) {
      return next(new ApiError(409, "Budget for this category in this month already exists"));
    }

    const budget = await Budget.create({
      user: req.user._id,
      category,
      limit: Number(limit),
      month: Number(month),
      year: Number(year),
    });

    res.status(201).json({
      success: true,
      message: "Budget created successfully",
      data: budget,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Cập nhật hạn mức ngân sách
export const updateBudget = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { limit } = req.body;

    const budget = await Budget.findOne({ _id: id, user: req.user._id });
    if (!budget) {
      return next(new ApiError(404, "Budget not found"));
    }

    if (limit !== undefined) budget.limit = Number(limit);
    await budget.save();

    res.status(200).json({
      success: true,
      message: "Budget updated successfully",
      data: budget,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Xóa ngân sách
export const deleteBudget = async (req, res, next) => {
  try {
    const { id } = req.params;

    const budget = await Budget.findOneAndDelete({ _id: id, user: req.user._id });
    if (!budget) {
      return next(new ApiError(404, "Budget not found"));
    }

    res.status(200).json({
      success: true,
      message: "Budget deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};