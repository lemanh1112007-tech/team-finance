import { ArrowRight, ReceiptText } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Transaction } from '../../types';
import { formatCurrency, formatDate } from '../../utils/format';
import CategoryIcon from '../common/CategoryIcon';

interface RecentTransactionsProps {
  transactions: Transaction[];
  loading: boolean;
}

export default function RecentTransactions({
  transactions,
  loading,
}: RecentTransactionsProps) {
  return (
    <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-text-primary">
            Giao dịch gần đây
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Các khoản thu chi mới nhất được ghi nhận
          </p>
        </div>

        <Link
          to="/transactions"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
        >
          <span>Xem tất cả</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="flex items-center justify-between py-2 animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-slate-200" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-28 bg-slate-200 rounded" />
                  <div className="h-3 w-20 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="h-4 w-24 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="py-10 text-center">
          <div className="w-11 h-11 rounded-2xl bg-slate-100 text-text-secondary flex items-center justify-center mx-auto mb-2.5">
            <ReceiptText className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-text-primary">
            Chưa có giao dịch gần đây
          </p>
          <p className="text-xs text-text-secondary mt-1">
            Các giao dịch mới tạo sẽ tự động xuất hiện tại đây.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {transactions.slice(0, 5).map((tx) => {
            const isIncome = tx.type === 'income';
            const catName =
              typeof tx.category === 'object' && tx.category !== null
                ? tx.category.name
                : 'Danh mục';
            const catIcon =
              typeof tx.category === 'object' && tx.category !== null
                ? tx.category.icon
                : undefined;

            return (
              <div
                key={tx._id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CategoryIcon icon={catIcon} isIncome={isIncome} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-text-primary truncate">
                      {catName}
                    </p>
                    <p className="text-xs text-text-secondary truncate">
                      {formatDate(tx.date)}
                      {tx.description ? ` • ${tx.description}` : ''}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-sm font-bold whitespace-nowrap ${
                    isIncome ? 'text-income' : 'text-expense'
                  }`}
                >
                  {isIncome ? '+' : '-'}
                  {formatCurrency(tx.amount)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}