import api from './api';
import type {
  ApiResponse,
  Transaction,
  TransactionFilters,
  TransactionPayload,
} from '../types';

export const transactionService = {
  getTransactions: (filters?: TransactionFilters) => {
    const cleanParams = Object.fromEntries(
      Object.entries(filters || {}).filter(
        ([, value]) => value !== '' && value !== undefined && value !== null
      )
    );
    return api.get<never, ApiResponse<Transaction[]>>('/transactions', {
      params: cleanParams,
    });
  },

  getTransactionById: (id: string) => {
    return api.get<never, ApiResponse<Transaction>>(`/transactions/${id}`);
  },

  createTransaction: (payload: TransactionPayload) => {
    return api.post<never, ApiResponse<Transaction>>('/transactions', payload);
  },

  updateTransaction: (id: string, payload: Partial<TransactionPayload>) => {
    return api.put<never, ApiResponse<Transaction>>(`/transactions/${id}`, payload);
  },

  deleteTransaction: (id: string) => {
    return api.delete<never, ApiResponse<null>>(`/transactions/${id}`);
  },
};