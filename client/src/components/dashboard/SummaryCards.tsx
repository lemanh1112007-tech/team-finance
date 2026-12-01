import {
  ArrowDownRight,
  ArrowUpRight,
  Scale,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { DashboardSummary } from '../../types';
import { formatCurrency } from '../../utils/format';

interface SummaryCardsProps {
  summary: DashboardSummary | null;
  loading: boolean;
}

export default function SummaryCards({ summary, loading }: SummaryCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="bg-surface rounded-2xl border border-border p-5 animate-pulse space-y-3"
          >
            <div className="h-4 w-24 bg-slate-200 rounded" />
            <div className="h-7 w-36 bg-slate-200 rounded" />
            <div className="h-3 w-28 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  const totalBalance = summary?.totalBalance ?? 0;
  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpense = summary?.totalExpense ?? 0;
  const monthlyDifference =
    summary?.monthlyDifference ?? totalIncome - totalExpense;
  const incomeChange = summary?.comparison?.incomeChangePercent;
  const expenseChange = summary?.comparison?.expenseChangePercent;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Tổng số dư */}
      <div className="bg-surface rounded-2xl border border-border p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-text-secondary">
            Tổng số dư
          </span>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-primary flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <p
            className={`text-2xl font-bold tracking-tight ${
              totalBalance >= 0 ? 'text-text-primary' : 'text-expense'
            }`}
          >
            {formatCurrency(totalBalance)}
          </p>
          <p className="text-xs text-text-secondary mt-1">
            Số dư tích lũy hiện tại
          </p>
        </div>
      </div>

      {/* Tổng thu nhập tháng */}
      <div className="bg-surface rounded-2xl border border-border p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-text-secondary">
            Thu nhập tháng này
          </span>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-income flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <p className="text-2xl font-bold tracking-tight text-income">
            +{formatCurrency(totalIncome)}
          </p>
          {typeof incomeChange === 'number' ? (
            <p className="inline-flex items-center gap-1 text-xs text-text-secondary mt-1">
              {incomeChange >= 0 ? (
                <ArrowUpRight className="w-3.5 h-3.5 text-income" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5 text-expense" />
              )}
              <span>
                {incomeChange >= 0 ? `+${incomeChange}%` : `${incomeChange}%`} so
                với tháng trước
              </span>
            </p>
          ) : (
            <p className="text-xs text-text-secondary mt-1">
              Tổng các khoản thu trong tháng
            </p>
          )}
        </div>
      </div>

      {/* Tổng chi tiêu tháng */}
      <div className="bg-surface rounded-2xl border border-border p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-text-secondary">
            Chi tiêu tháng này
          </span>
          <div className="w-10 h-10 rounded-xl bg-red-50 text-expense flex items-center justify-center">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <p className="text-2xl font-bold tracking-tight text-expense">
            -{formatCurrency(totalExpense)}
          </p>
          {typeof expenseChange === 'number' ? (
            <p className="inline-flex items-center gap-1 text-xs text-text-secondary mt-1">
              {expenseChange <= 0 ? (
                <ArrowDownRight className="w-3.5 h-3.5 text-income" />
              ) : (
                <ArrowUpRight className="w-3.5 h-3.5 text-expense" />
              )}
              <span>
                {expenseChange >= 0 ? `+${expenseChange}%` : `${expenseChange}%`}{' '}
                so với tháng trước
              </span>
            </p>
          ) : (
            <p className="text-xs text-text-secondary mt-1">
              Tổng các khoản chi trong tháng
            </p>
          )}
        </div>
      </div>

      {/* Chênh lệch thu chi */}
      <div className="bg-surface rounded-2xl border border-border p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-text-secondary">
            Chênh lệch tháng
          </span>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-warning flex items-center justify-center">
            <Scale className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <p
            className={`text-2xl font-bold tracking-tight ${
              monthlyDifference >= 0 ? 'text-primary' : 'text-expense'
            }`}
          >
            {monthlyDifference >= 0 ? '+' : ''}
            {formatCurrency(monthlyDifference)}
          </p>
          <p className="text-xs text-text-secondary mt-1">
            {monthlyDifference >= 0
              ? 'Thu nhập đang vượt chi tiêu'
              : 'Chi tiêu đang vượt thu nhập'}
          </p>
        </div>
      </div>
    </div>
  );
}