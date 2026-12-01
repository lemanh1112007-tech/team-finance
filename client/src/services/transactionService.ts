import api from './api';
import type {
  ApiResponse,
  Transaction,
  TransactionFilters,
  TransactionPayload,
} from '../types';

export const transactionService = {
  getTransactions: async (
    filters?: TransactionFilters
  ): Promise<ApiResponse<Transaction[]>> => {
    const cleanParams = Object.fromEntries(
      Object.entries(filters || {}).filter(
        ([, value]) => value !== '' && value !== undefined && value !== null
      )
    );
    const res = await api.get<ApiResponse<Transaction[]>>('/transactions', {
      params: cleanParams,
    });
    return res.data;
  },

  getTransactionById: async (
    id: string
  ): Promise<ApiResponse<Transaction>> => {
    const res = await api.get<ApiResponse<Transaction>>(`/transactions/${id}`);
    return res.data;
  },

  createTransaction: async (
    payload: TransactionPayload
  ): Promise<ApiResponse<Transaction>> => {
    const res = await api.post<ApiResponse<Transaction>>(
      '/transactions',
      payload
    );
    return res.data;
  },

  updateTransaction: async (
    id: string,
    payload: Partial<TransactionPayload>
  ): Promise<ApiResponse<Transaction>> => {
    const res = await api.put<ApiResponse<Transaction>>(
      `/transactions/${id}`,
      payload
    );
    return res.data;
  },

  deleteTransaction: async (id: string): Promise<ApiResponse<null>> => {
    const res = await api.delete<ApiResponse<null>>(`/transactions/${id}`);
    return res.data;
  },
};