import Transaction from '../models/Transaction.js';
import ApiError from '../utils/ApiError.js';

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

export const getTransactions = async (req, res, next) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id })
      .populate('category', 'name icon type')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      message: 'Get transactions successfully',
      data: transactions,
    });
  } catch (error) {
    next(error);
  }
};