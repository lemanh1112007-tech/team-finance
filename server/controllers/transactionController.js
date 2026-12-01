import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import Category from '../models/Category.js';
import ApiError from '../utils/ApiError.js';

//tạo giao dịch mới
export const createTransaction = async (req, res, next) => {
  try {
    const { category, type, amount, description, date } = req.body;

    //số tiền phải > 0
    if (amount === undefined || amount === null || Number(amount) <= 0) {
      throw new ApiError(400, 'Amount must be greater than 0');
    }

    //kiểm tra danh mục tồn tại, thuộc user hiện tại và khớp type
    const categoryDoc = await Category.findById(category);
    if (!categoryDoc) {
      throw new ApiError(404, 'Category not found');
    }
    if (categoryDoc.user.toString() !== req.user.id) {
      throw new ApiError(403, 'User not authorized to use this category');
    }
    if (categoryDoc.type !== type) {
      throw new ApiError(400, 'Category type must match transaction type');
    }

    const transaction = await Transaction.create({
      user: req.user.id,
      category,
      type,
      amount,
      description,
      date: date || Date.now(),
    });

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

//lấy danh sách giao dịch có lọc, tìm kiếm, sắp xếp, phân trang
export const getTransactions = async (req, res, next) => {
  try {
    const {
      type,
      category,
      startDate,
      endDate,
      search,
      sortBy = 'date',
      order = 'desc',
      page = 1,
      limit = 10,
    } = req.query;

    const query = { user: req.user.id };

    if (type) query.type = type;
    if (category) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        throw new ApiError(400, 'Invalid category ID format');
      }
      query.category = category;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        const start = new Date(startDate);
        if (Number.isNaN(start.getTime())) {
          throw new ApiError(400, 'Invalid startDate format');
        }
        start.setUTCHours(0, 0, 0, 0);
        query.date.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        if (Number.isNaN(end.getTime())) {
          throw new ApiError(400, 'Invalid endDate format');
        }
        end.setUTCHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    if (search) {
      query.description = { $regex: search, $options: 'i' };
    }

    const allowedSortFields = ['date', 'amount', 'createdAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'date';
    const sortDirection = order === 'asc' ? 1 : -1;
    const sortOption =
      sortField === 'createdAt'
        ? { createdAt: sortDirection, _id: sortDirection }
        : { [sortField]: sortDirection, createdAt: sortDirection, _id: sortDirection };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (pageNum - 1) * limitNum;

    const [transactions, total] = await Promise.all([
      Transaction.find(query)
        .populate('category', 'name icon type')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Transaction.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      message: 'Get transactions successfully',
      data: transactions,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

//lấy chi tiết 1 giao dịch
export const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id).populate(
      'category',
      'name icon type'
    );

    if (!transaction) {
      throw new ApiError(404, 'Transaction not found');
    }

    if (transaction.user.toString() !== req.user.id) {
      throw new ApiError(403, 'User not authorized to access this transaction');
    }

    res.status(200).json({
      success: true,
      message: 'Get transaction successfully',
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

//cập nhật giao dịch
export const updateTransaction = async (req, res, next) => {
  try {
    const { category, type, amount, description, date } = req.body;

    let transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      throw new ApiError(404, 'Transaction not found');
    }

    if (transaction.user.toString() !== req.user.id) {
      throw new ApiError(403, 'User not authorized to update this transaction');
    }

    if (amount !== undefined && Number(amount) <= 0) {
      throw new ApiError(400, 'Amount must be greater than 0');
    }

    if (category || type) {
      const targetCategoryId = category || transaction.category;
      const targetType = type || transaction.type;

      const categoryDoc = await Category.findById(targetCategoryId);
      if (!categoryDoc) {
        throw new ApiError(404, 'Category not found');
      }
      if (categoryDoc.user.toString() !== req.user.id) {
        throw new ApiError(403, 'User not authorized to use this category');
      }
      if (categoryDoc.type !== targetType) {
        throw new ApiError(400, 'Category type must match transaction type');
      }
    }

    transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { category, type, amount, description, date },
      { new: true, runValidators: true }
    ).populate('category', 'name icon type');

    res.status(200).json({
      success: true,
      message: 'Transaction updated successfully',
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

//xóa giao dịch
export const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      throw new ApiError(404, 'Transaction not found');
    }

    if (transaction.user.toString() !== req.user.id) {
      throw new ApiError(403, 'User not authorized to delete this transaction');
    }

    await transaction.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};