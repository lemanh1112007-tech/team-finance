import {
  getSummaryStats,
  getMonthlyStats,
  getCategoryStats,
  getBudgetProgressStats,
} from '../services/statisticsService.js';
import ApiError from '../utils/ApiError.js';

const validateYear = (rawYear) => {
  if (rawYear === undefined || rawYear === '') {
    return new Date().getFullYear();
  }
  const year = Number(rawYear);
  if (!Number.isInteger(year) || year < 1900 || year > 2100) {
    throw new ApiError(400, 'Year must be a valid integer between 1900 and 2100');
  }
  return year;
};

const parseMonthYear = (query) => {
  const now = new Date();
  let month = now.getMonth() + 1;

  if (query.month !== undefined && query.month !== '') {
    const parsedMonth = Number(query.month);
    if (!Number.isInteger(parsedMonth) || parsedMonth < 1 || parsedMonth > 12) {
      throw new ApiError(400, 'Month must be between 1 and 12');
    }
    month = parsedMonth;
  }

  const year = validateYear(query.year);
  return { month, year };
};

//lấy tổng quan tài chính (Dashboard & Reports)
export const getSummary = async (req, res, next) => {
  try {
    const { month, year } = parseMonthYear(req.query);
    const data = await getSummaryStats(req.user._id, month, year);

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
    const year = validateYear(req.query.year);
    const data = await getMonthlyStats(req.user._id, year);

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
    const data = await getCategoryStats(req.user._id, month, year, type);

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
    const data = await getBudgetProgressStats(req.user._id, month, year);

    res.status(200).json({
      success: true,
      message: 'Get budget progress successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};