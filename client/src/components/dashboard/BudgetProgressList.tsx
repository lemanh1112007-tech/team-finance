import { AlertTriangle, CheckCircle2, PiggyBank } from 'lucide-react';
import type { BudgetProgress } from '../../types';
import { formatCurrency } from '../../utils/format';
import CategoryIcon from '../common/CategoryIcon';

interface BudgetProgressListProps {
  budgets: BudgetProgress[];
  loading: boolean;
}

export default function BudgetProgressList({
  budgets,
  loading,
}: BudgetProgressListProps) {
  return (
    <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="text-base font-bold text-text-primary">
          Tiến độ ngân sách tháng
        </h3>
        <p className="text-xs text-text-secondary mt-0.5">
          Theo dõi hạn mức chi tiêu đã thiết lập theo danh mục
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="space-y-2 animate-pulse">
              <div className="h-4 w-40 bg-slate-200 rounded" />
              <div className="h-2.5 w-full bg-slate-100 rounded-full" />
            </div>
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <div className="py-10 text-center">
          <div className="w-11 h-11 rounded-2xl bg-slate-100 text-text-secondary flex items-center justify-center mx-auto mb-2.5">
            <PiggyBank className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-text-primary">
            Chưa có ngân sách nào trong tháng
          </p>
          <p className="text-xs text-text-secondary mt-1">
            Thiết lập ngân sách ở mục Ngân sách để kiểm soát chi tiêu hiệu quả.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {budgets.map((budget) => {
            const isOver = budget.isOverBudget || budget.percentage >= 100;
            const isNearLimit = !isOver && budget.percentage >= 80;
            const barWidth = Math.min(Math.max(budget.percentage, 0), 100);

            const barColor = isOver
              ? 'bg-expense'
              : isNearLimit
                ? 'bg-warning'
                : 'bg-primary';

            return (
              <div
                key={budget._id}
                className="p-3.5 rounded-xl border border-border/80 bg-background/50 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CategoryIcon icon={budget.category?.icon} isIncome={false} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-text-primary truncate">
                        {budget.category?.name || 'Danh mục'}
                      </p>
                      <p className="text-xs text-text-secondary">
                        Đã chi {formatCurrency(budget.spent)} /{' '}
                        {formatCurrency(budget.limit)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    {isOver ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-expense">
                        <AlertTriangle className="w-3 h-3" />
                        Vượt mức ({Math.round(budget.percentage)}%)
                      </span>
                    ) : isNearLimit ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-warning">
                        <AlertTriangle className="w-3 h-3" />
                        {Math.round(budget.percentage)}%
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-income">
                        <CheckCircle2 className="w-3 h-3" />
                        {Math.round(budget.percentage)}%
                      </span>
                    )}
                  </div>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-text-secondary">
                  <span>
                    {budget.remaining >= 0
                      ? `Còn lại: ${formatCurrency(budget.remaining)}`
                      : `Vượt mức: ${formatCurrency(Math.abs(budget.remaining))}`}
                  </span>
                  <span>
                    Tháng {budget.month}/{budget.year}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}