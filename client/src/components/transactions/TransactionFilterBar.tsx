import { ArrowUpDown, RotateCcw, Search } from 'lucide-react';
import type { Category, TransactionFilters, TransactionType } from '../../types';

interface TransactionFilterBarProps {
  filters: TransactionFilters;
  categories: Category[];
  onFilterChange: (newFilters: Partial<TransactionFilters>) => void;
  onReset: () => void;
}

export default function TransactionFilterBar({
  filters,
  categories,
  onFilterChange,
  onReset,
}: TransactionFilterBarProps) {
  const filteredCategories = filters.type
    ? categories.filter((cat) => cat.type === filters.type)
    : categories;

  const sortValue = `${filters.sortBy || 'date'}_${filters.order || 'desc'}`;

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.type ||
      filters.category ||
      filters.startDate ||
      filters.endDate ||
      sortValue !== 'date_desc'
  );

  const handleSortChange = (value: string) => {
    const [sortBy, order] = value.split('_') as [
      'date' | 'amount',
      'asc' | 'desc',
    ];
    onFilterChange({ sortBy, order, page: 1 });
  };

  return (
    <div className="bg-surface rounded-2xl border border-border p-4 sm:p-5 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.search || ''}
            onChange={(e) =>
              onFilterChange({ search: e.target.value, page: 1 })
            }
            placeholder="Tìm theo mô tả giao dịch..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <select
          value={filters.type || ''}
          onChange={(e) =>
            onFilterChange({
              type: (e.target.value as TransactionType) || undefined,
              category: undefined,
              page: 1,
            })
          }
          className="w-full px-3.5 py-2 rounded-xl border border-border text-sm text-text-primary bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">Tất cả loại</option>
          <option value="income">Thu nhập</option>
          <option value="expense">Chi tiêu</option>
        </select>

        <select
          value={filters.category || ''}
          onChange={(e) =>
            onFilterChange({
              category: e.target.value || undefined,
              page: 1,
            })
          }
          className="w-full px-3.5 py-2 rounded-xl border border-border text-sm text-text-primary bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">Tất cả danh mục</option>
          {filteredCategories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasActiveFilters}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-border text-sm font-medium text-text-secondary hover:bg-slate-50 hover:text-text-primary disabled:opacity-40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Đặt lại</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-3 border-t border-border/60">
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-text-secondary whitespace-nowrap">
            Từ ngày:
          </label>
          <input
            type="date"
            value={filters.startDate || ''}
            onChange={(e) =>
              onFilterChange({
                startDate: e.target.value || undefined,
                page: 1,
              })
            }
            className="w-full px-3 py-1.5 rounded-xl border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-text-secondary whitespace-nowrap">
            Đến ngày:
          </label>
          <input
            type="date"
            value={filters.endDate || ''}
            onChange={(e) =>
              onFilterChange({
                endDate: e.target.value || undefined,
                page: 1,
              })
            }
            className="w-full px-3 py-1.5 rounded-xl border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-text-secondary shrink-0" />
          <select
            value={sortValue}
            onChange={(e) => handleSortChange(e.target.value)}
            aria-label="Sắp xếp giao dịch"
            className="w-full px-3 py-1.5 rounded-xl border border-border text-sm text-text-primary bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="date_desc">Ngày mới nhất</option>
            <option value="date_asc">Ngày cũ nhất</option>
            <option value="amount_desc">Số tiền cao đến thấp</option>
            <option value="amount_asc">Số tiền thấp đến cao</option>
          </select>
        </div>
      </div>
    </div>
  );
}