import {
  ChevronLeft,
  ChevronRight,
  FileText,
  icons,
  Pencil,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import type { PaginationMeta, Transaction } from '../../types';
import { formatCurrency, formatDate } from '../../utils/format';

interface TransactionTableProps {
  transactions: Transaction[];
  pagination: PaginationMeta;
  loading: boolean;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  onPageChange: (page: number) => void;
}

const iconMap = icons as Record<string, LucideIcon | undefined>;

const toPascalCase = (value: string): string =>
  value
    .trim()
    .split(/[-_\s]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

const getCategoryDisplay = (category: Transaction['category']) => {
  if (typeof category === 'object' && category !== null) {
    return {
      name: category.name,
      icon: category.icon,
    };
  }
  return {
    name: 'Danh mục',
    icon: undefined,
  };
};

function CategoryBadgeIcon({
  icon,
  isIncome,
}: {
  icon?: string;
  isIncome: boolean;
}) {
  if (icon) {
    const IconComponent = iconMap[toPascalCase(icon)];
    if (IconComponent) {
      return (
        <span
          className={`w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 ${
            isIncome
              ? 'bg-emerald-50 text-income'
              : 'bg-red-50 text-expense'
          }`}
        >
          <IconComponent className="w-4 h-4" />
        </span>
      );
    }

    return <span className="text-base leading-none">{icon}</span>;
  }

  return (
    <span
      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
        isIncome ? 'bg-income' : 'bg-expense'
      }`}
    />
  );
}

export default function TransactionTable({
  transactions,
  pagination,
  loading,
  onEdit,
  onDelete,
  onPageChange,
}: TransactionTableProps) {
  if (loading) {
    return (
      <div className="bg-surface rounded-2xl border border-border p-10 text-center">
        <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-text-secondary">
          Đang tải danh sách giao dịch...
        </p>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="bg-surface rounded-2xl border border-border p-12 text-center">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-text-secondary flex items-center justify-center mx-auto mb-3">
          <FileText className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-text-primary">
          Chưa có giao dịch nào
        </h3>
        <p className="text-sm text-text-secondary mt-1">
          Thử thay đổi bộ lọc hoặc bấm &ldquo;Thêm giao dịch&rdquo; để ghi nhận
          khoản thu chi mới.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-2xl border border-border overflow-hidden">
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border bg-slate-50/70 text-xs font-semibold uppercase text-text-secondary">
              <th className="py-3.5 px-5">Ngày</th>
              <th className="py-3.5 px-5">Danh mục</th>
              <th className="py-3.5 px-5">Loại</th>
              <th className="py-3.5 px-5">Mô tả</th>
              <th className="py-3.5 px-5 text-right">Số tiền</th>
              <th className="py-3.5 px-5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-sm">
            {transactions.map((tx) => {
              const cat = getCategoryDisplay(tx.category);
              const isIncome = tx.type === 'income';
              return (
                <tr
                  key={tx._id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3.5 px-5 text-text-secondary whitespace-nowrap">
                    {formatDate(tx.date)}
                  </td>
                  <td className="py-3.5 px-5 font-medium text-text-primary whitespace-nowrap">
                    <div className="inline-flex items-center gap-2.5">
                      <CategoryBadgeIcon icon={cat.icon} isIncome={isIncome} />
                      <span>{cat.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        isIncome
                          ? 'bg-emerald-50 text-income'
                          : 'bg-red-50 text-expense'
                      }`}
                    >
                      {isIncome ? 'Thu nhập' : 'Chi tiêu'}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-text-secondary max-w-xs truncate">
                    {tx.description || '—'}
                  </td>
                  <td
                    className={`py-3.5 px-5 text-right font-semibold whitespace-nowrap ${
                      isIncome ? 'text-income' : 'text-expense'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(tx)}
                        title="Chỉnh sửa"
                        className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-emerald-50 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(tx)}
                        title="Xóa"
                        className="p-1.5 rounded-lg text-text-secondary hover:text-expense hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="md:hidden divide-y divide-border">
        {transactions.map((tx) => {
          const cat = getCategoryDisplay(tx.category);
          const isIncome = tx.type === 'income';
          return (
            <div key={tx._id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <CategoryBadgeIcon icon={cat.icon} isIncome={isIncome} />
                    <span className="font-semibold text-sm text-text-primary">
                      {cat.name}
                    </span>
                  </div>
                  <p className="text-xs text-text-secondary mt-0.5">
                    {formatDate(tx.date)}
                  </p>
                </div>

                <span
                  className={`text-sm font-bold ${
                    isIncome ? 'text-income' : 'text-expense'
                  }`}
                >
                  {isIncome ? '+' : '-'}
                  {formatCurrency(tx.amount)}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-text-secondary truncate max-w-[65%]">
                  {tx.description || 'Không có mô tả'}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(tx)}
                    className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-emerald-50 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(tx)}
                    className="p-1.5 rounded-lg text-text-secondary hover:text-expense hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-5 py-3.5 border-t border-border bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
        <p className="text-text-secondary">
          Hiển thị{' '}
          <span className="font-medium text-text-primary">
            {transactions.length}
          </span>{' '}
          / <span className="font-medium text-text-primary">{pagination.total}</span>{' '}
          giao dịch
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-surface text-text-primary hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Trước</span>
          </button>

          <span className="px-2 text-text-secondary">
            Trang{' '}
            <strong className="text-text-primary">{pagination.page}</strong> /{' '}
            {pagination.totalPages || 1}
          </span>

          <button
            type="button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-surface text-text-primary hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <span>Sau</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}