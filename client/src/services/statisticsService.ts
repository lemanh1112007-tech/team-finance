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
  getSummaryStats: async (params: {
    month: number;
    year: number;
  }): Promise<ApiResponse<DashboardSummary>> => {
    const res = await api.get<ApiResponse<DashboardSummary>>(
      '/statistics/summary',
      { params }
    );
    return res.data;
  },

  getMonthlyStats: async (params: {
    year: number;
  }): Promise<ApiResponse<MonthlyStat[]>> => {
    const res = await api.get<ApiResponse<MonthlyStat[]>>(
      '/statistics/monthly',
      { params }
    );
    return res.data;
  },

  getCategoryStats: async (params: {
    month: number;
    year: number;
    type?: TransactionType;
  }): Promise<ApiResponse<CategoryStat[]>> => {
    const res = await api.get<ApiResponse<CategoryStat[]>>(
      '/statistics/categories',
      { params }
    );
    return res.data;
  },

  getBudgetProgressStats: async (params: {
    month: number;
    year: number;
  }): Promise<ApiResponse<BudgetProgress[]>> => {
    const res = await api.get<ApiResponse<BudgetProgress[]>>(
      '/statistics/budget-progress',
      { params }
    );
    return res.data;
  },
};