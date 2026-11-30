import api from './api';
import type {
  ApiResponse,
  BudgetProgress,
  CategoryStat,
  DashboardSummary,
  MonthlyStat,
  TransactionType,
} from '../types';

export const statisticsService = {
  getSummaryStats: (params: { month: number; year: number }) => {
    return api.get<never, ApiResponse<DashboardSummary>>('/statistics/summary', {
      params,
    });
  },

  getMonthlyStats: (params: { year: number }) => {
    return api.get<never, ApiResponse<MonthlyStat[]>>('/statistics/monthly', {
      params,
    });
  },

  getCategoryStats: (params: {
    month: number;
    year: number;
    type?: TransactionType;
  }) => {
    return api.get<never, ApiResponse<CategoryStat[]>>('/statistics/categories', {
      params,
    });
  },

  getBudgetProgressStats: (params: { month: number; year: number }) => {
    return api.get<never, ApiResponse<BudgetProgress[]>>(
      '/statistics/budget-progress',
      { params }
    );
  },
};