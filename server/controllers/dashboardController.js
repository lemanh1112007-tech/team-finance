import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import '../models/Category.js';

//lấy dữ liệu tổng quan cho Dashboard (tổng thu, chi, số dư, 5 giao dịch gần nhất)
export const getDashboardSummary = async (req, res, next) => {
  try {
    const { month, year } = req.query;

    const matchCondition = {
      user: new mongoose.Types.ObjectId(req.user.id),
    };

    if (month && year) {
      const m = parseInt(month, 10);
      const y = parseInt(year, 10);
      const startDate = new Date(y, m - 1, 1);
      const endDate = new Date(y, m, 0, 23, 59, 59, 999);
      matchCondition.date = { $gte: startDate, $lte: endDate };
    }

    const [totals, recentTransactions] = await Promise.all([
      Transaction.aggregate([
        { $match: matchCondition },
        {
          $group: {
            _id: '$type',
            totalAmount: { $sum: '$amount' },
          },
        },
      ]),
      Transaction.find({ user: req.user.id })
        .populate('category', 'name icon type')
        .sort({ date: -1 })
        .limit(5),
    ]);

    let totalIncome = 0;
    let totalExpense = 0;

    totals.forEach((item) => {
      if (item._id === 'income') totalIncome = item.totalAmount;
      if (item._id === 'expense') totalExpense = item.totalAmount;
    });

    const balance = totalIncome - totalExpense;

    res.status(200).json({
      success: true,
      message: 'Get dashboard summary successfully',
      data: {
        summary: {
          totalIncome,
          totalExpense,
          balance,
        },
        recentTransactions,
      },
    });
  } catch (error) {
    next(error);
  }
};