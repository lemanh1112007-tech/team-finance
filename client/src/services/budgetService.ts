import api from "./api";
import type { ApiResponse, Budget } from "../types";

export const budgetService = {
  getAll: async (month?: number, year?: number) => {
    const res = await api.get<ApiResponse<Budget[]>>("/budgets", {
      params: { month, year },
    });
    return res.data;
  },
  create: async (data: { category: string; limit: number; month: number; year: number }) => {
    const res = await api.post<ApiResponse<Budget>>("/budgets", data);
    return res.data;
  },
  update: async (id: string, data: { limit?: number; month?: number; year?: number }) => {
    const res = await api.put<ApiResponse<Budget>>(`/budgets/${id}`, data);
    return res.data;
  },
  remove: async (id: string) => {
    const res = await api.delete<ApiResponse<null>>(`/budgets/${id}`);
    return res.data;
  },
};
