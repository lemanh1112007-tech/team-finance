import Category from "../models/Category.js";
import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";
import ApiError from "../utils/ApiError.js";

// 1.Các danh mục của user đang đăng nhập
export const getCategories = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.type && ["income", "expense"].includes(req.query.type)) {
      filter.type = req.query.type;
    }
    const categories = await Category.find(filter).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Tạo mới danh mục
export const createCategory = async (req, res, next) => {
  try {
    const { name, type, icon } = req.body;
    if (!name || !type) {
      return next(new ApiError(400, "Please provide category name and type (income/expense)"));
    }
    
    if (!["income", "expense"].includes(type)) {
      return next(new ApiError(400, "Category type must be either income or expense"));
    }

    // Kiểm tra trùng lặp 
    const existingCategory = await Category.findOne({
      user: req.user._id,
      name: name.trim(),
      type,
    });
    if (existingCategory) {
      return next(new ApiError(409, "Category already exists with this name and type"));
    }

    const category = await Category.create({
      user: req.user._id,
      name: name.trim(),
      type,
      icon: icon || "default-icon",
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Cập nhật danh mục
export const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type, icon } = req.body;
    if (type && !["income", "expense"].includes(type)) {
      return next(new ApiError(400, "Category type must be either income or expense"));
    }

    const category = await Category.findOne({ _id: id, user: req.user._id });
    if (!category) {
      return next(new ApiError(404, "Category not found"));
    }

    if (name) category.name = name.trim();
    if (type) category.type = type;
    if (icon) category.icon = icon;

    await category.save();

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Xóa danh mục
export const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await Category.findOne({ _id: id, user: req.user._id });
    if (!category) {
      return next(new ApiError(404, "Category not found"));
    }

    const [usedInTransaction, usedInBudget] = await Promise.all([
      Transaction.exists({ user: req.user._id, category: id }),
      Budget.exists({ user: req.user._id, category: id }),
    ]);

    if (usedInTransaction || usedInBudget) {
      return next(
        new ApiError(409, "Cannot delete category because it is being referenced by transactions or budgets")
      );
    }

    await category.deleteOne();

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};