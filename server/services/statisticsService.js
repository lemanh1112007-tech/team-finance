import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import '../models/Category.js';

const getMonthDateRange = (month, year) => {
  const startDate = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
  return { startDate, endDate };
};

const calcChangePercent = (current, previous) => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100 * 100) / 100;
};

// tổng quan tài chính (Dashboard & Reports Summary)
export const getSummaryStats = async (userId, month, year) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const { startDate, endDate } = getMonthDateRange(month, year);

  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  const { startDate: prevStart, endDate: prevEnd } = getMonthDateRange(prevMonth, prevYear);

  const [allTimeAgg, currentMonthAgg, prevMonthAgg, recentTransactions] = await Promise.all([
    // tổng thu/chi toàn thời gian để tính Tổng số dư hiện tại
    Transaction.aggregate([
      { $match: { user: userObjectId } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    // tổng thu/chi trong tháng được chọn
    Transaction.aggregate([
      {
        $match: {
          user: userObjectId,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    // tổng thu/chi tháng trước
    Transaction.aggregate([
      {
        $match: {
          user: userObjectId,
          date: { $gte: prevStart, $lte: prevEnd },
        },
      },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    // 5 giao dịch gần nhất
    Transaction.find({ user: userId })
      .populate('category', 'name icon type')
      .sort({ date: -1, createdAt: -1, _id: -1 })
      .limit(5),
  ]);

  const extractTotals = (aggResult) => {
    let income = 0;
    let expense = 0;
    aggResult.forEach((item) => {
      if (item._id === 'income') income = item.total;
      if (item._id === 'expense') expense = item.total;
    });
    return { income, expense };
  };

  const allTime = extractTotals(allTimeAgg);
  const current = extractTotals(currentMonthAgg);
  const previous = extractTotals(prevMonthAgg);

  return {
    month,
    year,
    totalBalance: allTime.income - allTime.expense,
    totalIncome: current.income,
    totalExpense: current.expense,
    monthlyDifference: current.income - current.expense,
    comparison: {
      prevMonth,
      prevYear,
      prevIncome: previous.income,
      prevExpense: previous.expense,
      incomeChangePercent: calcChangePercent(current.income, previous.income),
      expenseChangePercent: calcChangePercent(current.expense, previous.expense),
    },
    recentTransactions,
  };
};

// thống kê thu/chi 12 tháng trong năm (biểu đồ cột)
export const getMonthlyStats = async (userId, year) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const startOfYear = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
  const endOfYear = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));

  const monthlyAgg = await Transaction.aggregate([
    {
      $match: {
        user: userObjectId,
        date: { $gte: startOfYear, $lte: endOfYear },
      },
    },
    {
      $group: {
        _id: {
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
      },
    },
  ]);

  const monthsData = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    year,
    income: 0,
    expense: 0,
    balance: 0,
  }));

  monthlyAgg.forEach((item) => {
    const monthIndex = item._id.month - 1;
    if (item._id.type === 'income') {
      monthsData[monthIndex].income = item.total;
    } else if (item._id.type === 'expense') {
      monthsData[monthIndex].expense = item.total;
    }
  });

  monthsData.forEach((m) => {
    m.balance = m.income - m.expense;
  });

  return monthsData;
};

// phân bổ thu/chi theo danh mục trong tháng (biểu đồ tròn)
export const getCategoryStats = async (userId, month, year, type = 'expense') => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const { startDate, endDate } = getMonthDateRange(month, year);

  const categoryAgg = await Transaction.aggregate([
    {
      $match: {
        user: userObjectId,
        type,
        date: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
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
    {
      $project: {
        _id: 0,
        category: '$_id',
        name: { $ifNull: ['$categoryInfo.name', 'Chưa phân loại'] },
        icon: { $ifNull: ['$categoryInfo.icon', 'Tag'] },
        total: 1,
        count: 1,
      },
    },
    { $sort: { total: -1 } },
  ]);

  const grandTotal = categoryAgg.reduce((sum, item) => sum + item.total, 0);

  return categoryAgg.map((item) => ({
    ...item,
    percentage: grandTotal > 0 ? Math.round((item.total / grandTotal) * 100) : 0,
  }));
};

// tiến độ sử dụng ngân sách theo tháng
export const getBudgetProgressStats = async (userId, month, year) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const { startDate, endDate } = getMonthDateRange(month, year);

  const [budgets, expenseByCategoryAgg] = await Promise.all([
    Budget.find({ user: userId, month, year }).populate('category', 'name icon type'),
    Transaction.aggregate([
      {
        $match: {
          user: userObjectId,
          type: 'expense',
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: '$category',
          spent: { $sum: '$amount' },
        },
      },
    ]),
  ]);

  const spentMap = new Map();
  expenseByCategoryAgg.forEach((item) => {
    if (item._id) {
      spentMap.set(item._id.toString(), item.spent);
    }
  });

  return budgets.map((budget) => {
    const catId = budget.category?._id?.toString() || budget.category?.toString();
    const spent = spentMap.get(catId) || 0;
    const remaining = budget.limit - spent;
    const percentage =
      budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0;

    return {
      _id: budget._id,
      category: budget.category,
      month: budget.month,
      year: budget.year,
      limit: budget.limit,
      spent,
      remaining,
      percentage,
      isOverBudget: spent > budget.limit,
    };
  });
};