import Budget from "../models/Budget.js";
import Category from "../models/Category.js";
import Transaction from "../models/Transaction.js";
import ApiError from "../utils/ApiError.js";

// 1. Lấy danh sách ngân sách của user
export const getBudgets = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.month) filter.month = Number(req.query.month);
    if (req.query.year) filter.year = Number(req.query.year);

    const budgets = await Budget.find(filter)
      .populate("category", "name type icon")
      .sort({ createdAt: -1 });

    const budgetsWithProgress = await Promise.all(
      budgets.map(async (budget) => {
        const startDate = new Date(budget.year, budget.month - 1, 1);
        const endDate = new Date(budget.year, budget.month, 1);
        const categoryId = budget.category?._id || budget.category;

        const result = await Transaction.aggregate([
          {
            $match: {
              user: req.user._id,
              category: categoryId,
              type: "expense",
              date: { $gte: startDate, $lt: endDate },
            },
          },
          { $group: { _id: null, totalSpent: { $sum: "$amount" } } },
        ]);

        const spent = result.length > 0 ? result[0].totalSpent : 0;
        const remaining = budget.limit - spent;
        const percentage = budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0;

        return {
          ...budget.toObject(),
          spent,
          remaining,
          percentage,
          isOverBudget: spent > budget.limit,
        };
      })
    );

    res.status(200).json({
      success: true,
      message: "Budgets fetched successfully",
      data: budgetsWithProgress,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Tạo ngân sách mới 
export const createBudget = async (req, res, next) => {
  try {
   const { category, limit, month, year } = req.body;

    if (!category || limit === undefined || limit === null || month === undefined || year === undefined) {
      return next(new ApiError(400, "Please provide category, limit, month, and year"));
    }

    if (Number(limit) <= 0) {
      return next(new ApiError(400, "Budget limit must be greater than 0"));
    }

    if (Number(month) < 1 || Number(month) > 12) {
      return next(new ApiError(400, "Month must be between 1 and 12"));
    }

    const existingCategory = await Category.findOne({ _id: category, user: req.user._id });
    if (!existingCategory) {
      return next(new ApiError(404, "Category not found"));
    }
    if (existingCategory.type !== "expense") {
      return next(new ApiError(400, "Budget can only be set for expense categories"));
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

    if (limit !== undefined && Number(limit) <= 0) {
      return next(new ApiError(400, "Budget limit must be greater than 0"));
    }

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