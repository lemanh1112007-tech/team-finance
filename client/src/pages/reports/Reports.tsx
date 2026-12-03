import { useCallback, useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { AlertCircle } from 'lucide-react';
import CategoryBreakdownReport from '../../components/reports/CategoryBreakdownReport';
import MonthlyComparisonSection from '../../components/reports/MonthlyComparisonSection';
import MonthlyTrendChart from '../../components/reports/MonthlyTrendChart';
import ReportFilterBar from '../../components/reports/ReportFilterBar';
import { statisticsService } from '../../services/statisticsService';
import type {
  CategoryStat,
  DashboardSummary,
  MonthlyStat,
  TransactionType,
} from '../../types';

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

export default function Reports() {
  const now = new Date();
  const currentYear = now.getFullYear();

  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [year, setYear] = useState<number>(currentYear);
  const [categoryType, setCategoryType] = useState<TransactionType>('expense');

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStat[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([]);

  const [loadingOverview, setLoadingOverview] = useState<boolean>(true);
  const [loadingCategory, setLoadingCategory] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const years = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

  const loadOverviewAndMonthly = useCallback(async () => {
    setLoadingOverview(true);
    setError(null);

    try {
      const [summaryRes, monthlyRes] = await Promise.all([
        statisticsService.getSummaryStats({ month, year }),
        statisticsService.getMonthlyStats({ year }),
      ]);

      setSummary(summaryRes.data);
      setMonthlyStats(monthlyRes.data || []);
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(
          err,
          'Không thể tải dữ liệu báo cáo. Vui lòng thử lại.'
        )
      );
    } finally {
      setLoadingOverview(false);
    }
  }, [month, year]);

  const loadCategoryBreakdown = useCallback(async () => {
    setLoadingCategory(true);

    try {
      const categoryRes = await statisticsService.getCategoryStats({
        month,
        year,
        type: categoryType,
      });
      setCategoryStats(categoryRes.data || []);
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(err, 'Không thể tải dữ liệu phân bổ danh mục.')
      );
    } finally {
      setLoadingCategory(false);
    }
  }, [month, year, categoryType]);

  useEffect(() => {
    loadOverviewAndMonthly();
  }, [loadOverviewAndMonthly]);

  useEffect(() => {
    loadCategoryBreakdown();
  }, [loadCategoryBreakdown]);

  const handleRefreshAll = () => {
    loadOverviewAndMonthly();
    loadCategoryBreakdown();
  };

  const isRefreshing = loadingOverview || loadingCategory;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-text-primary">
          Báo cáo & Thống kê tài chính
        </h1>
        <p className="text-sm text-text-secondary mt-1">
          Phân tích chi tiết thu nhập, chi tiêu, biến động so với tháng trước và
          tỷ trọng từng danh mục
        </p>
      </div>

      <ReportFilterBar
        month={month}
        year={year}
        years={years}
        categoryType={categoryType}
        loading={isRefreshing}
        onMonthChange={setMonth}
        onYearChange={setYear}
        onCategoryTypeChange={setCategoryType}
        onRefresh={handleRefreshAll}
      />

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-between gap-3 text-sm text-expense">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={handleRefreshAll}
            className="px-3 py-1 rounded-lg bg-white border border-red-200 text-xs font-semibold hover:bg-red-50 cursor-pointer shrink-0"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Khối 1: Tổng hợp thu/chi/chênh lệch & Bảng so sánh với tháng trước */}
      <MonthlyComparisonSection
        summary={summary}
        month={month}
        year={year}
        loading={loadingOverview}
      />

      {/* Khối 2: Biểu đồ xu hướng 12 tháng trong năm */}
      <MonthlyTrendChart
        data={monthlyStats}
        year={year}
        loading={loadingOverview}
      />

      {/* Khối 3: Phân bổ thu/chi theo từng danh mục */}
      <CategoryBreakdownReport
        data={categoryStats}
        categoryType={categoryType}
        month={month}
        year={year}
        loading={loadingCategory}
      />
    </div>
  );
}