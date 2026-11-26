export type TransactionType = "income" | "expense";
export type UserRole = "user";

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
  user: string;
  category: Category | string;
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  createdAt?: string;
  updatedAt?: string;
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

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: unknown[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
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
