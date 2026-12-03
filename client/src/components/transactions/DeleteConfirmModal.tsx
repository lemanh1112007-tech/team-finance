import { AlertTriangle } from 'lucide-react';
import type { Transaction } from '../../types';
import { formatCurrency } from '../../utils/format';

interface DeleteConfirmModalProps {
  transaction: Transaction | null;
  submitting: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export default function DeleteConfirmModal({
  transaction,
  submitting,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!transaction) return null;

  const categoryName =
    typeof transaction.category === 'object' && transaction.category !== null
      ? transaction.category.name
      : 'Giao dịch';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-sm bg-surface rounded-2xl border border-border shadow-lg p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-expense flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-text-primary">
              Xác nhận xóa giao dịch
            </h3>
            <p className="text-sm text-text-secondary mt-1">
              Bạn có chắc muốn xóa khoản{' '}
              <strong className="text-text-primary">{categoryName}</strong> trị
              giá{' '}
              <strong className="text-expense">
                {formatCurrency(transaction.amount)}
              </strong>
              ? Hành động này không thể hoàn tác.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-4 py-2 rounded-xl border border-border text-sm font-medium text-text-secondary hover:bg-slate-50 cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className="px-4 py-2 rounded-xl bg-expense hover:bg-red-600 text-white text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Đang xóa...' : 'Xóa giao dịch'}
          </button>
        </div>
      </div>
    </div>
  );
}