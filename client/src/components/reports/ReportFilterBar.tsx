import { Calendar, RefreshCw } from 'lucide-react';
import type { TransactionType } from '../../types';

interface ReportFilterBarProps {
  month: number;
  year: number;
  years: number[];
  categoryType: TransactionType;
  loading: boolean;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  onCategoryTypeChange: (type: TransactionType) => void;
  onRefresh: () => void;
}

const MONTHS = Array.from({ length: 12 }, (_, idx) => idx + 1);

export default function ReportFilterBar({
  month,
  year,
  years,
  categoryType,
  loading,
  onMonthChange,
  onYearChange,
  onCategoryTypeChange,
  onRefresh,
}: ReportFilterBarProps) {
  return (
    <div className="bg-surface rounded-2xl border border-border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="inline-flex items-center gap-2 bg-background border border-border rounded-xl px-3.5 py-2">
          <Calendar className="w-4 h-4 text-text-secondary" />
          <select
            aria-label="Chọn tháng báo cáo"
            value={month}
            onChange={(e) => onMonthChange(Number(e.target.value))}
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
            aria-label="Chọn năm báo cáo"
            value={year}
            onChange={(e) => onYearChange(Number(e.target.value))}
            className="text-sm font-medium text-text-primary bg-transparent focus:outline-none cursor-pointer"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                Năm {y}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-surface text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Cập nhật</span>
        </button>
      </div>

      <div className="inline-flex items-center p-1 rounded-xl bg-background border border-border self-start sm:self-auto">
        <button
          type="button"
          onClick={() => onCategoryTypeChange('expense')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            categoryType === 'expense'
              ? 'bg-expense text-white shadow-xs'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Danh mục Chi tiêu
        </button>
        <button
          type="button"
          onClick={() => onCategoryTypeChange('income')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            categoryType === 'income'
              ? 'bg-income text-white shadow-xs'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Danh mục Thu nhập
        </button>
      </div>
    </div>
  );
}