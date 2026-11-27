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

    if (typeof name !== "string" || !name.trim()) {
      return next(new ApiError(400, "Category name must be a non-empty string"));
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

    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
      return next(new ApiError(400, "Category name cannot be empty"));
    }

    if (type !== undefined && !["income", "expense"].includes(type)) {
      return next(new ApiError(400, "Category type must be either income or expense"));
    }

    const category = await Category.findOne({ _id: id, user: req.user._id });
    if (!category) {
      return next(new ApiError(404, "Category not found"));
    }

    if (type && type !== category.type) {
      const [usedInTransaction, usedInBudget] = await Promise.all([
        Transaction.exists({ user: req.user._id, category: id }),
        Budget.exists({ user: req.user._id, category: id }),
      ]);

      if (usedInTransaction || usedInBudget) {
        return next(
          new ApiError(409, "Cannot change category type while referenced by transactions or budgets")
        );
      }
    }

    const nextName = name !== undefined ? name.trim() : category.name;
    const nextType = type !== undefined ? type : category.type;

    const existingCategory = await Category.findOne({
      user: req.user._id,
      name: nextName,
      type: nextType,
      _id: { $ne: id },
    });
    if (existingCategory) {
      return next(new ApiError(409, "Category with this name already exists"));
    }

    category.name = nextName;
    category.type = nextType;
    if (icon !== undefined) category.icon = icon;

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