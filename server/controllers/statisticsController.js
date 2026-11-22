import {
  getSummaryStats,
  getMonthlyStats,
  getCategoryStats,
  getBudgetProgressStats,
} from '../services/statisticsService.js';

const parseMonthYear = (query) => {
  const now = new Date();
  const month = parseInt(query.month, 10) || now.getMonth() + 1;
  const year = parseInt(query.year, 10) || now.getFullYear();
  return { month, year };
};

//lấy tổng quan tài chính (Dashboard & Reports)
export const getSummary = async (req, res, next) => {
  try {
    const { month, year } = parseMonthYear(req.query);
    const data = await getSummaryStats(req.user.id, month, year);

    res.status(200).json({
      success: true,
      message: 'Get financial summary successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

//lấy thống kê thu chi 12 tháng theo năm
export const getMonthly = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    const data = await getMonthlyStats(req.user.id, year);

    res.status(200).json({
      success: true,
      message: 'Get monthly statistics successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

//lấy phân bổ thu/chi theo danh mục
export const getCategories = async (req, res, next) => {
  try {
    const { month, year } = parseMonthYear(req.query);
    const type = req.query.type === 'income' ? 'income' : 'expense';
    const data = await getCategoryStats(req.user.id, month, year, type);

    res.status(200).json({
      success: true,
      message: 'Get category statistics successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

//lấy tiến độ sử dụng ngân sách theo tháng
export const getBudgetProgress = async (req, res, next) => {
  try {
    const { month, year } = parseMonthYear(req.query);
    const data = await getBudgetProgressStats(req.user.id, month, year);

    res.status(200).json({
      success: true,
      message: 'Get budget progress successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};