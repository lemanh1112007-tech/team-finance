import mongoose from "mongoose";
import Budget from "../models/Budget.js";
import Category from "../models/Category.js";
import Transaction from "../models/Transaction.js";
import ApiError from "../utils/ApiError.js";

export const getBudgets = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };

    if (req.query.month !== undefined && req.query.month !== "") {
      const monthNum = Number(req.query.month);
      if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 12) {
        return next(new ApiError(400, "Month must be between 1 and 12"));
      }
      filter.month = monthNum;
    }

    if (req.query.year !== undefined && req.query.year !== "") {
      const yearNum = Number(req.query.year);
      if (!Number.isInteger(yearNum) || yearNum < 1900 || yearNum > 2100) {
        return next(new ApiError(400, "Year must be a valid integer"));
      }
      filter.year = yearNum;
    }

    const budgets = await Budget.find(filter)
      .populate("category", "name type icon")
      .sort({ createdAt: -1 });

    const budgetsWithProgress = await Promise.all(
      budgets.map(async (budget) => {
        const startDate = new Date(Date.UTC(budget.year, budget.month - 1, 1));
        const endDate = new Date(Date.UTC(budget.year, budget.month, 1));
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

export const createBudget = async (req, res, next) => {
  try {
    const { category, limit, month, year } = req.body;

    if (
      !category ||
      limit === undefined ||
      limit === null ||
      limit === "" ||
      month === undefined ||
      month === null ||
      month === "" ||
      year === undefined ||
      year === null ||
      year === ""
    ) {
      return next(new ApiError(400, "Please provide category, limit, month, and year"));
    }

    if (!mongoose.Types.ObjectId.isValid(category)) {
      return next(new ApiError(400, "Invalid category ID format"));
    }

    const limitNum = Number(limit);
    const monthNum = Number(month);
    const yearNum = Number(year);

    if (!Number.isFinite(limitNum) || limitNum <= 0) {
      return next(new ApiError(400, "Budget limit must be greater than 0"));
    }

    if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 12) {
      return next(new ApiError(400, "Month must be between 1 and 12"));
    }

    if (!Number.isInteger(yearNum) || yearNum < 1900 || yearNum > 2100) {
      return next(new ApiError(400, "Year must be a valid integer"));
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
      month: monthNum,
      year: yearNum,
    });
    if (existingBudget) {
      return next(new ApiError(409, "Budget for this category in this month already exists"));
    }

    const budget = await Budget.create({
      user: req.user._id,
      category,
      limit: limitNum,
      month: monthNum,
      year: yearNum,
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

export const updateBudget = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { limit, month, year } = req.body;

    if (limit !== undefined) {
      const limitNum = Number(limit);
      if (limit === null || limit === "" || !Number.isFinite(limitNum) || limitNum <= 0) {
        return next(new ApiError(400, "Budget limit must be greater than 0"));
      }
    }

    if (month !== undefined) {
      const monthNum = Number(month);
      if (
        month === null ||
        month === "" ||
        !Number.isInteger(monthNum) ||
        monthNum < 1 ||
        monthNum > 12
      ) {
        return next(new ApiError(400, "Month must be between 1 and 12"));
      }
    }

    if (year !== undefined) {
      const yearNum = Number(year);
      if (
        year === null ||
        year === "" ||
        !Number.isInteger(yearNum) ||
        yearNum < 1900 ||
        yearNum > 2100
      ) {
        return next(new ApiError(400, "Year must be a valid integer"));
      }
    }

    const budget = await Budget.findOne({ _id: id, user: req.user._id });
    if (!budget) {
      return next(new ApiError(404, "Budget not found"));
    }

    const nextMonth = month !== undefined ? Number(month) : budget.month;
    const nextYear = year !== undefined ? Number(year) : budget.year;

    const existingBudget = await Budget.findOne({
      user: req.user._id,
      category: budget.category,
      month: nextMonth,
      year: nextYear,
      _id: { $ne: id },
    });
    if (existingBudget) {
      return next(new ApiError(409, "Budget for this category in this month already exists"));
    }

    if (limit !== undefined) budget.limit = Number(limit);
    budget.month = nextMonth;
    budget.year = nextYear;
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