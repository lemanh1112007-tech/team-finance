import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type {
  Category,
  Transaction,
  TransactionPayload,
  TransactionType,
} from '../../types';
import { toInputDate } from '../../utils/format';

interface TransactionModalProps {
  isOpen: boolean;
  categories: Category[];
  initialData: Transaction | null;
  submitting: boolean;
  apiError?: string | null;
  onClose: () => void;
  onSubmit: (payload: TransactionPayload) => Promise<void>;
}

export default function TransactionModal({
  isOpen,
  categories,
  initialData,
  submitting,
  apiError,
  onClose,
  onSubmit,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(toInputDate());
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const availableCategories = categories.filter((cat) => cat.type === type);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);

    if (initialData) {
      setType(initialData.type);
      setAmount(String(initialData.amount));
      const existingCatId =
        typeof initialData.category === 'object' && initialData.category !== null
          ? initialData.category._id
          : String(initialData.category);
      setCategoryId(existingCatId);
      setDate(toInputDate(initialData.date));
      setDescription(initialData.description || '');
    } else {
      const defaultType: TransactionType = 'expense';
      setType(defaultType);
      setAmount('');
      const firstCat = categories.find((cat) => cat.type === defaultType);
      setCategoryId(firstCat?._id || '');
      setDate(toInputDate());
      setDescription('');
    }
  }, [isOpen, initialData, categories]);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const matchingCats = categories.filter((cat) => cat.type === nextType);
    if (!matchingCats.some((cat) => cat._id === categoryId)) {
      setCategoryId(matchingCats[0]?._id || '');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      setFormError('Số tiền phải lớn hơn 0');
      return;
    }
    if (!categoryId) {
      setFormError('Vui lòng chọn danh mục giao dịch');
      return;
    }
    if (!date) {
      setFormError('Vui lòng chọn ngày giao dịch');
      return;
    }

    await onSubmit({
      type,
      amount: numericAmount,
      category: categoryId,
      date,
      description: description.trim(),
    });
  };

  if (!isOpen) return null;

  const displayError = formError || apiError;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md bg-surface rounded-2xl border border-border shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h3 className="text-base font-bold text-text-primary">
            {initialData ? 'Chỉnh sửa giao dịch' : 'Thêm giao dịch mới'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-secondary hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {displayError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-expense">
              {displayError}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Loại giao dịch
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-background border border-border">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  type === 'expense'
                    ? 'bg-expense text-white shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Chi tiêu
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  type === 'income'
                    ? 'bg-income text-white shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Thu nhập
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Số tiền (VNĐ)
            </label>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ví dụ: 50000"
              className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Danh mục
            </label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text-primary bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="" disabled>
                -- Chọn danh mục --
              </option>
              {availableCategories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {availableCategories.length === 0 && (
              <p className="text-xs text-warning mt-1">
                Chưa có danh mục nào cho loại này. Hãy tạo danh mục ở trang Danh
                mục trước.
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Ngày giao dịch
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Mô tả / Ghi chú
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nhập mô tả ngắn cho giao dịch (không bắt buộc)..."
              className="w-full px-3.5 py-2 rounded-xl border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-border text-sm font-medium text-text-secondary hover:bg-slate-50 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting
                ? 'Đang lưu...'
                : initialData
                  ? 'Lưu thay đổi'
                  : 'Thêm giao dịch'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}