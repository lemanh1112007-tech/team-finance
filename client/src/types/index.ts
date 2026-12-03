export type TransactionType = 'income' | 'expense';
export type UserRole = 'user';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  user: string;
  name: string;
  type: TransactionType;
  icon: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Transaction {
  _id: string;
  user?: string;
  category: Category | string;
  type: TransactionType;
  amount: number;
  description?: string;
  date: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionPayload {
  category: string;
  type: TransactionType;
  amount: number;
  description?: string;
  date: string;
}

export interface TransactionFilters {
  page?: number;
  limit?: number;
  type?: TransactionType | '';
  category?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy?: 'date' | 'amount' | 'createdAt';
  order?: 'asc' | 'desc';
}

export interface Budget {
  _id: string;
  user: string;
  category: Category | string;
  month: number;
  year: number;
  limit: number;
  spent?: number;
  remaining?: number;
  percentage?: number;
  isOverBudget?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type PaginationMeta = Pagination;

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: Pagination;
  errors?: unknown[];
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: Pagination;
}

export interface AuthResponse {
  user?: User;
  _id?: string;
  name?: string;
  email?: string;
  role?: UserRole;
  token: string;
}

export interface DashboardSummary {
  month: number;
  year: number;
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  monthlyDifference: number;
  comparison?: {
    prevMonth: number;
    prevYear: number;
    prevIncome: number;
    prevExpense: number;
    incomeChangePercent: number;
    expenseChangePercent: number;
  };
  recentTransactions: Transaction[];
}

export interface MonthlyStat {
  month: number;
  year?: number;
  income: number;
  expense: number;
  balance: number;
}

export interface CategoryStat {
  category: string;
  name: string;
  icon?: string;
  total: number;
  count?: number;
  percentage: number;
}

export interface BudgetProgress {
  _id: string;
  category: Category;
  month: number;
  year: number;
  limit: number;
  spent: number;
  remaining: number;
  percentage: number;
  isOverBudget: boolean;
}