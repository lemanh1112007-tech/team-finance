import api from "./api";
import type { ApiResponse, Category, TransactionType } from "../types";

export const categoryService = {
  getAll: async (type?: TransactionType) => {
    const res = await api.get<ApiResponse<Category[]>>("/categories", {
      params: type ? { type } : undefined,
    });
    return res.data;
  },
  create: async (data: { name: string; type: TransactionType; icon?: string }) => {
    const res = await api.post<ApiResponse<Category>>("/categories", data);
    return res.data;
  },
  update: async (id: string, data: { name?: string; type?: TransactionType; icon?: string }) => {
    const res = await api.put<ApiResponse<Category>>(`/categories/${id}`, data);
    return res.data;
  },
  remove: async (id: string) => {
    const res = await api.delete<ApiResponse<null>>(`/categories/${id}`);
    return res.data;
  },
};
