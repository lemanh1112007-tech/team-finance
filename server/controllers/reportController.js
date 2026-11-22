import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';

//thống kê tỷ trọng thu/chi theo danh mục(biểu đồ tròn)
export const getCategoryReport = async (req, res, next) => {
  try {
    const { type = 'expense', month, year } = req.query;

    const matchCondition = {
      user: new mongoose.Types.ObjectId(req.user.id),
      type,
    };

    if (month && year) {
      const m = parseInt(month, 10);
      const y = parseInt(year, 10);
      matchCondition.date = {
        $gte: new Date(y, m - 1, 1),
        $lte: new Date(y, m, 0, 23, 59, 59, 999),
      };
    } else if (year) {
      const y = parseInt(year, 10);
      matchCondition.date = {
        $gte: new Date(y, 0, 1),
        $lte: new Date(y, 11, 31, 23, 59, 59, 999),
      };
    }

    const stats = await Transaction.aggregate([
      { $match: matchCondition },
      {
        $group: {
          _id: '$category',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo',
        },
      },
      {
        $unwind: {
          path: '$categoryInfo',
          preserveNullAndEmptyArrays: true,
        },
      },
      { $sort: { totalAmount: -1 } },
    ]);

    const grandTotal = stats.reduce((sum, item) => sum + item.totalAmount, 0);

    const formattedData = stats.map((item) => ({
      categoryId: item._id,
      name: item.categoryInfo?.name || 'Chưa phân loại',
      icon: item.categoryInfo?.icon || '📦',
      totalAmount: item.totalAmount,
      count: item.count,
      percentage:
        grandTotal > 0
          ? Number(((item.totalAmount / grandTotal) * 100).toFixed(2))
          : 0,
    }));

    res.status(200).json({
      success: true,
      message: 'Get category report successfully',
      data: {
        type,
        grandTotal,
        breakdown: formattedData,
      },
    });
  } catch (error) {
    next(error);
  }
};

//thống kê thu/chi theo 12 tháng trong năm (biểu đồ cột/đường)
export const getMonthlyReport = async (req, res, next) => {
  try {
    const targetYear = parseInt(req.query.year, 10) || new Date().getFullYear();

    const rawStats = await Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id),
          date: {
            $gte: new Date(targetYear, 0, 1),
            $lte: new Date(targetYear, 11, 31, 23, 59, 59, 999),
          },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: '$date' },
            type: '$type',
          },
          totalAmount: { $sum: '$amount' },
        },
      },
    ]);

    const monthlyData = Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
    }));

    rawStats.forEach((item) => {
      const monthIndex = item._id.month - 1;
      if (item._id.type === 'income') {
        monthlyData[monthIndex].totalIncome = item.totalAmount;
      } else if (item._id.type === 'expense') {
        monthlyData[monthIndex].totalExpense = item.totalAmount;
      }
    });

    monthlyData.forEach((m) => {
      m.balance = m.totalIncome - m.totalExpense;
    });

    res.status(200).json({
      success: true,
      message: 'Get monthly report successfully',
      data: {
        year: targetYear,
        months: monthlyData,
      },
    });
  } catch (error) {
    next(error);
  }
};