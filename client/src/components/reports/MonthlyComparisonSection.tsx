import {
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  Scale,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { DashboardSummary } from '../../types';
import { formatCurrency } from '../../utils/format';

interface MonthlyComparisonSectionProps {
  summary: DashboardSummary | null;
  month: number;
  year: number;
  loading: boolean;
}

function ChangeBadge({
  percent,
  invertGood = false,
}: {
  percent?: number;
  invertGood?: boolean;
}) {
  if (typeof percent !== 'number' || Number.isNaN(percent)) {
    return <span className="text-xs text-text-secondary">—</span>;
  }

  if (percent === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-text-secondary">
        <Minus className="w-3 h-3" />
        0%
      </span>
    );
  }

  const isPositive = percent > 0;
  const isGood = invertGood ? !isPositive : isPositive;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
        isGood ? 'bg-emerald-50 text-income' : 'bg-red-50 text-expense'
      }`}
    >
      {isPositive ? (
        <ArrowUpRight className="w-3.5 h-3.5" />
      ) : (
        <ArrowDownRight className="w-3.5 h-3.5" />
      )}
      {isPositive ? `+${percent}%` : `${percent}%`}
    </span>
  );
}

export default function MonthlyComparisonSection({
  summary,
  month,
  year,
  loading,
}: MonthlyComparisonSectionProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-surface rounded-2xl border border-border p-5 animate-pulse space-y-3"
            >
              <div className="h-4 w-28 bg-slate-200 rounded" />
              <div className="h-7 w-40 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
        <div className="bg-surface rounded-2xl border border-border p-6 h-44 animate-pulse" />
      </div>
    );
  }

  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpense = summary?.totalExpense ?? 0;
  const monthlyDifference =
    summary?.monthlyDifference ?? totalIncome - totalExpense;

  const comparison = summary?.comparison;
  const prevLabel = comparison
    ? `Tháng ${comparison.prevMonth}/${comparison.prevYear}`
    : 'Tháng trước';
  const currentLabel = `Tháng ${month}/${year}`;

  const prevIncome = comparison?.prevIncome ?? 0;
  const prevExpense = comparison?.prevExpense ?? 0;
  const prevDifference = prevIncome - prevExpense;

  const incomeDiff = totalIncome - prevIncome;
  const expenseDiff = totalExpense - prevExpense;
  const netDiff = monthlyDifference - prevDifference;

  return (
    <div className="space-y-6">
      {/* 3 Thẻ tổng hợp theo tháng */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface rounded-2xl border border-border p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text-secondary">
              Tổng thu nhập ({currentLabel})
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-income flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-income mt-3">
            +{formatCurrency(totalIncome)}
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs text-text-secondary">
            <ChangeBadge percent={comparison?.incomeChangePercent} />
            <span>so với {prevLabel}</span>
          </div>
        </div>

        <div className="bg-surface rounded-2xl border border-border p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text-secondary">
              Tổng chi tiêu ({currentLabel})
            </span>
            <div className="w-9 h-9 rounded-xl bg-red-50 text-expense flex items-center justify-center">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-expense mt-3">
            -{formatCurrency(totalExpense)}
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs text-text-secondary">
            <ChangeBadge
              percent={comparison?.expenseChangePercent}
              invertGood
            />
            <span>so với {prevLabel}</span>
          </div>
        </div>

        <div className="bg-surface rounded-2xl border border-border p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text-secondary">
              Chênh lệch thu chi
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-warning flex items-center justify-center">
              <Scale className="w-5 h-5" />
            </div>
          </div>
          <p
            className={`text-2xl font-bold mt-3 ${
              monthlyDifference >= 0 ? 'text-primary' : 'text-expense'
            }`}
          >
            {monthlyDifference >= 0 ? '+' : ''}
            {formatCurrency(monthlyDifference)}
          </p>
          <p className="mt-2 text-xs text-text-secondary">
            {totalIncome > 0
              ? `Tỷ lệ tiết kiệm: ${Math.round(
                  (monthlyDifference / totalIncome) * 100
                )}% thu nhập`
              : 'Chưa phát sinh thu nhập trong tháng'}
          </p>
        </div>
      </div>

      {/* Bảng đối chiếu chi tiết với tháng trước */}
      <div className="bg-surface rounded-2xl border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <h3 className="text-base font-bold text-text-primary">
              So sánh với tháng trước
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Đối chiếu biến động tài chính giữa {prevLabel} và {currentLabel}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-slate-50/70 text-xs font-semibold uppercase text-text-secondary">
                <th className="py-3 px-5">Chỉ tiêu</th>
                <th className="py-3 px-5 text-right">{prevLabel}</th>
                <th className="py-3 px-5 text-right">{currentLabel}</th>
                <th className="py-3 px-5 text-right">Biến động (VNĐ)</th>
                <th className="py-3 px-5 text-right">Tỷ lệ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="py-3.5 px-5 font-medium text-text-primary">
                  Thu nhập
                </td>
                <td className="py-3.5 px-5 text-right text-text-secondary">
                  {formatCurrency(prevIncome)}
                </td>
                <td className="py-3.5 px-5 text-right font-semibold text-income">
                  {formatCurrency(totalIncome)}
                </td>
                <td
                  className={`py-3.5 px-5 text-right font-medium ${
                    incomeDiff >= 0 ? 'text-income' : 'text-expense'
                  }`}
                >
                  {incomeDiff >= 0 ? '+' : ''}
                  {formatCurrency(incomeDiff)}
                </td>
                <td className="py-3.5 px-5 text-right">
                  <ChangeBadge percent={comparison?.incomeChangePercent} />
                </td>
              </tr>

              <tr>
                <td className="py-3.5 px-5 font-medium text-text-primary">
                  Chi tiêu
                </td>
                <td className="py-3.5 px-5 text-right text-text-secondary">
                  {formatCurrency(prevExpense)}
                </td>
                <td className="py-3.5 px-5 text-right font-semibold text-expense">
                  {formatCurrency(totalExpense)}
                </td>
                <td
                  className={`py-3.5 px-5 text-right font-medium ${
                    expenseDiff <= 0 ? 'text-income' : 'text-expense'
                  }`}
                >
                  {expenseDiff >= 0 ? '+' : ''}
                  {formatCurrency(expenseDiff)}
                </td>
                <td className="py-3.5 px-5 text-right">
                  <ChangeBadge
                    percent={comparison?.expenseChangePercent}
                    invertGood
                  />
                </td>
              </tr>

              <tr className="bg-slate-50/40">
                <td className="py-3.5 px-5 font-semibold text-text-primary">
                  Chênh lệch ròng
                </td>
                <td className="py-3.5 px-5 text-right text-text-secondary">
                  {prevDifference >= 0 ? '+' : ''}
                  {formatCurrency(prevDifference)}
                </td>
                <td
                  className={`py-3.5 px-5 text-right font-bold ${
                    monthlyDifference >= 0 ? 'text-primary' : 'text-expense'
                  }`}
                >
                  {monthlyDifference >= 0 ? '+' : ''}
                  {formatCurrency(monthlyDifference)}
                </td>
                <td
                  className={`py-3.5 px-5 text-right font-semibold ${
                    netDiff >= 0 ? 'text-income' : 'text-expense'
                  }`}
                >
                  {netDiff >= 0 ? '+' : ''}
                  {formatCurrency(netDiff)}
                </td>
                <td className="py-3.5 px-5 text-right text-xs text-text-secondary">
                  —
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}