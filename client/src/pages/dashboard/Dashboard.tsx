import { useCallback, useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { AlertCircle, Calendar, Plus, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import BudgetProgressList from '../../components/dashboard/BudgetProgressList';
import ExpenseCategoryChart from '../../components/dashboard/ExpenseCategoryChart';
import IncomeExpenseChart from '../../components/dashboard/IncomeExpenseChart';
import RecentTransactions from '../../components/dashboard/RecentTransactions';
import SummaryCards from '../../components/dashboard/SummaryCards';
import { statisticsService } from '../../services/statisticsService';
import type {
  BudgetProgress,
  CategoryStat,
  DashboardSummary,
  MonthlyStat,
} from '../../types';

const MONTHS = Array.from({ length: 12 }, (_, idx) => idx + 1);

const getApiErrorMessage = (err: unknown, fallback: string): string => {
  if (isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string; errors?: string[] }
      | undefined;
    return data?.errors?.[0] || data?.message || err.message || fallback;
  }
  if (err instanceof Error) return err.message;
  return fallback;
};

export default function Dashboard() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [year, setYear] = useState<number>(currentYear);

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStat[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([]);
  const [budgetProgress, setBudgetProgress] = useState<BudgetProgress[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const years = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [summaryRes, monthlyRes, categoryRes, budgetRes] = await Promise.all([
        statisticsService.getSummaryStats({ month, year }),
        statisticsService.getMonthlyStats({ year }),
        statisticsService.getCategoryStats({ month, year, type: 'expense' }),
        statisticsService.getBudgetProgressStats({ month, year }),
      ]);

      setSummary(summaryRes.data);
      setMonthlyStats(monthlyRes.data || []);
      setCategoryStats(categoryRes.data || []);
      setBudgetProgress(budgetRes.data || []);
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(
          err,
          'Không thể tải dữ liệu tổng quan. Vui lòng thử lại.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  return (
    <div className="space-y-6">
      {/* Thanh tiêu đề & Bộ chọn tháng/năm */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-text-primary">
            Tổng quan tài chính
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Theo dõi tình hình thu chi, phân bổ danh mục và tiến độ ngân sách
            tháng {month}/{year}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 bg-surface border border-border rounded-xl px-3 py-2">
            <Calendar className="w-4 h-4 text-text-secondary" />
            <select
              aria-label="Chọn tháng"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="text-sm font-medium text-text-primary bg-transparent focus:outline-none cursor-pointer"
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  Tháng {m}
                </option>
              ))}
            </select>

            <span className="text-border">|</span>

            <select
              aria-label="Chọn năm"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="text-sm font-medium text-text-primary bg-transparent focus:outline-none cursor-pointer"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={loadDashboardData}
            disabled={loading}
            title="Làm mới dữ liệu"
            className="inline-flex items-center justify-center p-2.5 rounded-xl border border-border bg-surface text-text-secondary hover:text-text-primary hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <Link
            to="/transactions"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm giao dịch</span>
          </Link>
        </div>
      </div>

      {/* Thông báo lỗi nếu gọi API thất bại */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-between gap-3 text-sm text-expense">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadDashboardData}
            className="px-3 py-1 rounded-lg bg-white border border-red-200 text-xs font-semibold hover:bg-red-50 cursor-pointer shrink-0"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Hàng 1: 4 Thẻ tổng quan */}
      <SummaryCards summary={summary} loading={loading} />

      {/* Hàng 2: Biểu đồ thu chi 12 tháng + Biểu đồ tròn phân bổ chi tiêu */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 xl:col-span-8">
          <IncomeExpenseChart
            data={monthlyStats}
            year={year}
            loading={loading}
          />
        </div>
        <div className="lg:col-span-5 xl:col-span-4">
          <ExpenseCategoryChart data={categoryStats} loading={loading} />
        </div>
      </div>

      {/* Hàng 3: Tiến độ ngân sách + Giao dịch gần đây */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <BudgetProgressList budgets={budgetProgress} loading={loading} />
        </div>
        <div className="lg:col-span-6">
          <RecentTransactions
            transactions={summary?.recentTransactions || []}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}