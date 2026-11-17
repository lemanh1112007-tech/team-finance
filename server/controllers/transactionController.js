import Transaction from '../models/Transaction.js';
import '../models/Category.js';
import ApiError from '../utils/ApiError.js';

//tạo giao dịch
export const createTransaction = async (req, res, next) => {
  try {
    const { category, type, amount, description, date } = req.body;

    // amount phải > 0
    if (amount <= 0) {
      throw new ApiError(400, 'Amount must be greater than 0');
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

//lấy danh sách giao dịch đã thêm lọc, tìm kiếm, sắp xếp, phân trang
export const getTransactions = async (req, res, next) => {
  try {
    const {
      type,
      category,
      startDate,
      endDate,
      search,
      sort = '-date',
      page = 1,
      limit = 10,
    } = req.query;

    const query = { user: req.user.id };

    if (type) query.type = type;
    if (category) query.category = category;

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    if (search) {
      query.description = { $regex: search, $options: 'i' };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (pageNum - 1) * limitNum;

    const [transactions, total] = await Promise.all([
      Transaction.find(query)
        .populate('category', 'name icon type')
        .sort(sort)
        .skip(skip)
        .limit(limitNum),
      Transaction.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      message: 'Get transactions successfully',
      data: transactions,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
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
    const transaction = await Transaction.findById(req.params.id).populate('category', 'name icon type');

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

    if (amount && amount <= 0) {
      throw new ApiError(400, 'Amount must be greater than 0');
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
      data: {},
    });
  } catch (error) {
    next(error);
  }
};