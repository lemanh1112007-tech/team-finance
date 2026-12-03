import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import { transactionService } from '../services/transactionService';
import type {
  PaginationMeta,
  Transaction,
  TransactionFilters,
  TransactionPayload,
} from '../types';

interface TransactionState {
  items: Transaction[];
  pagination: PaginationMeta;
  filters: TransactionFilters;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: TransactionState = {
  items: [],
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
  filters: {
    page: 1,
    limit: 10,
    sortBy: 'date',
    order: 'desc',
  },
  loading: false,
  submitting: false,
  error: null,
};

const extractErrorMessage = (err: unknown, fallback: string): string => {
  if (isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string; errors?: string[] }
      | undefined;
    return data?.errors?.[0] || data?.message || err.message || fallback;
  }
  if (err instanceof Error) return err.message;
  return fallback;
};

export const fetchTransactions = createAsyncThunk(
  'transactions/fetchAll',
  async (filters: TransactionFilters | undefined, { rejectWithValue }) => {
    try {
      const response = await transactionService.getTransactions(filters);
      return {
        items: response.data || [],
        pagination: response.pagination || {
          page: filters?.page || 1,
          limit: filters?.limit || 10,
          total: response.data?.length || 0,
          totalPages: 1,
        },
      };
    } catch (err: unknown) {
      return rejectWithValue(
        extractErrorMessage(err, 'Không thể tải danh sách giao dịch')
      );
    }
  }
);

export const createTransaction = createAsyncThunk(
  'transactions/create',
  async (payload: TransactionPayload, { rejectWithValue }) => {
    try {
      const response = await transactionService.createTransaction(payload);
      return response.data;
    } catch (err: unknown) {
      return rejectWithValue(
        extractErrorMessage(err, 'Không thể tạo giao dịch mới')
      );
    }
  }
);

export const updateTransaction = createAsyncThunk(
  'transactions/update',
  async (
    { id, payload }: { id: string; payload: Partial<TransactionPayload> },
    { rejectWithValue }
  ) => {
    try {
      const response = await transactionService.updateTransaction(id, payload);
      return response.data;
    } catch (err: unknown) {
      return rejectWithValue(
        extractErrorMessage(err, 'Không thể cập nhật giao dịch')
      );
    }
  }
);

export const deleteTransaction = createAsyncThunk(
  'transactions/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await transactionService.deleteTransaction(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(extractErrorMessage(err, 'Không thể xóa giao dịch'));
    }
  }
);

const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    setTransactionFilters: (state, action: PayloadAction<TransactionFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetTransactionFilters: (state) => {
      state.filters = initialState.filters;
    },
    clearTransactionError: (state) => {
      state.error = null;
    },
    clearTransactions: (state) => {
      state.items = [];
      state.pagination = initialState.pagination;
      state.filters = initialState.filters;
      state.loading = false;
      state.submitting = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createTransaction.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createTransaction.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(createTransaction.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(updateTransaction.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateTransaction.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(updateTransaction.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(deleteTransaction.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        state.submitting = false;
        state.items = state.items.filter((item) => item._id !== action.payload);
      })
      .addCase(deleteTransaction.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setTransactionFilters,
  resetTransactionFilters,
  clearTransactionError,
  clearTransactions,
} = transactionSlice.actions;

export default transactionSlice.reducer;