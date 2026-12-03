import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import DeleteConfirmModal from '../../components/transactions/DeleteConfirmModal';
import TransactionFilterBar from '../../components/transactions/TransactionFilterBar';
import TransactionModal from '../../components/transactions/TransactionModal';
import TransactionTable from '../../components/transactions/TransactionTable';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import {
  clearTransactionError,
  createTransaction,
  deleteTransaction,
  fetchTransactions,
  resetTransactionFilters,
  setTransactionFilters,
  updateTransaction,
} from '../../redux/transactionSlice';
import { categoryService } from '../../services/categoryService';
import type {
  Category,
  Transaction,
  TransactionFilters,
  TransactionPayload,
} from '../../types';

export default function Transactions() {
  const dispatch = useAppDispatch();
  const { items, pagination, filters, loading, submitting, error } =
    useAppSelector((state) => state.transactions);

  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await categoryService.getAll();
        setCategories(res.data || []);
      } catch {
        setCategories([]);
      }
    };
    loadCategories();
  }, []);

  useEffect(() => {
    dispatch(fetchTransactions(filters));
  }, [dispatch, filters]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleFilterChange = (newFilters: Partial<TransactionFilters>) => {
    dispatch(setTransactionFilters(newFilters));
  };

  const handleResetFilters = () => {
    dispatch(resetTransactionFilters());
  };

  const handleOpenCreate = () => {
    dispatch(clearTransactionError());
    setEditingTx(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tx: Transaction) => {
    dispatch(clearTransactionError());
    setEditingTx(tx);
    setIsModalOpen(true);
  };

  const handleSubmitForm = async (payload: TransactionPayload) => {
    if (editingTx) {
      const result = await dispatch(
        updateTransaction({ id: editingTx._id, payload })
      );
      if (updateTransaction.fulfilled.match(result)) {
        setIsModalOpen(false);
        setEditingTx(null);
        setToastMessage('Cập nhật giao dịch thành công');
        dispatch(fetchTransactions(filters));
      }
    } else {
      const result = await dispatch(createTransaction(payload));
      if (createTransaction.fulfilled.match(result)) {
        setIsModalOpen(false);
        setToastMessage('Thêm giao dịch mới thành công');
        dispatch(fetchTransactions(filters));
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTx) return;
    const result = await dispatch(deleteTransaction(deletingTx._id));
    if (deleteTransaction.fulfilled.match(result)) {
      setDeletingTx(null);
      setToastMessage('Đã xóa giao dịch');
      const currentPage = filters.page || 1;
      if (items.length === 1 && currentPage > 1) {
        dispatch(setTransactionFilters({ page: currentPage - 1 }));
      } else {
        dispatch(fetchTransactions(filters));
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-text-primary">
            Danh sách giao dịch
          </h2>
          <p className="text-sm text-text-secondary">
            Theo dõi, lọc và quản lý chi tiết các khoản thu chi cá nhân
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-medium shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm giao dịch</span>
        </button>
      </div>

      {toastMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-medium text-primary">
          {toastMessage}
        </div>
      )}

      {!isModalOpen && error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-expense">
          {error}
        </div>
      )}

      <TransactionFilterBar
        filters={filters}
        categories={categories}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <TransactionTable
        transactions={items}
        pagination={pagination}
        loading={loading}
        onEdit={handleOpenEdit}
        onDelete={(tx) => {
          dispatch(clearTransactionError());
          setDeletingTx(tx);
        }}
        onPageChange={(page) => handleFilterChange({ page })}
      />

      <TransactionModal
        isOpen={isModalOpen}
        categories={categories}
        initialData={editingTx}
        submitting={submitting}
        apiError={error}
        onClose={() => {
          dispatch(clearTransactionError());
          setIsModalOpen(false);
          setEditingTx(null);
        }}
        onSubmit={handleSubmitForm}
      />

      <DeleteConfirmModal
        transaction={deletingTx}
        submitting={submitting}
        onCancel={() => setDeletingTx(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}