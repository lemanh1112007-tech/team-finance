import { useState, useEffect, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { Pencil, PiggyBank, Plus, Trash2, X } from "lucide-react";
import { budgetService } from "../../services/budgetService";
import { categoryService } from "../../services/categoryService";
import type { Budget, Category } from "../../types";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const YEARS = [2024, 2025, 2026, 2027, 2028, 2029, 2030];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("vi-VN").format(value) + " đ";
};

const getCategoryName = (category: Category | string) => {
  if (typeof category === "object" && category !== null) {
    return category.name;
  }
  return "Danh mục";
};

const getCategoryId = (category: Category | string) => {
  if (typeof category === "object" && category !== null) {
    return category._id;
  }
  return category;
};

const Budgets = () => {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [expenseCategories, setExpenseCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const [formMonth, setFormMonth] = useState(now.getMonth() + 1);
  const [formYear, setFormYear] = useState(now.getFullYear());
  const [limit, setLimit] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchBudgets = async (month: number, year: number) => {
    try {
      setLoading(true);
      setError("");
      const res = await budgetService.getAll(month, year);
      setBudgets(res.data);
    } catch (err) {
      if (isAxiosError(err)) {
        setError(
          err.response?.data?.errors?.[0] ||
            err.response?.data?.message ||
            "Không thể tải danh sách ngân sách."
        );
      } else {
        setError("Có lỗi xảy ra. Vui lòng thử lại.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchExpenseCategories = async () => {
      try {
        const res = await categoryService.getAll("expense");
        setExpenseCategories(res.data);
      } catch (err) {
        if (isAxiosError(err)) {
          setError(
            err.response?.data?.errors?.[0] ||
              err.response?.data?.message ||
              "Không thể tải danh mục chi tiêu."
          );
        } else {
          setError("Có lỗi xảy ra. Vui lòng thử lại.");
        }
      }
    };

    fetchExpenseCategories();
  }, []);

  useEffect(() => {
    fetchBudgets(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear]);

  const openCreateModal = () => {
    setEditingBudget(null);
    setCategoryId(expenseCategories.length > 0 ? expenseCategories[0]._id : "");
    setFormMonth(selectedMonth);
    setFormYear(selectedYear);
    setLimit("");
    setModalError("");
    setIsModalOpen(true);
  };

  const openEditModal = (budget: Budget) => {
    setEditingBudget(budget);
    setCategoryId(getCategoryId(budget.category));
    setFormMonth(budget.month);
    setFormYear(budget.year);
    setLimit(String(budget.limit));
    setModalError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setIsModalOpen(false);
    setEditingBudget(null);
    setModalError("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setModalError("");
    setError("");
    setSuccess("");

    if (!editingBudget && !categoryId) {
      setModalError("Vui lòng chọn danh mục chi tiêu.");
      return;
    }

    const numericLimit = Number(limit);
    if (!limit || Number.isNaN(numericLimit) || numericLimit <= 0) {
      setModalError("Hạn mức ngân sách phải lớn hơn 0.");
      return;
    }

    try {
      setSubmitting(true);
      if (editingBudget) {
        await budgetService.update(editingBudget._id, {
          limit: numericLimit,
        });
        setSuccess("Cập nhật hạn mức ngân sách thành công.");
        setIsModalOpen(false);
        setEditingBudget(null);
        await fetchBudgets(selectedMonth, selectedYear);
      } else {
        await budgetService.create({
          category: categoryId,
          month: formMonth,
          year: formYear,
          limit: numericLimit,
        });
        setSuccess("Thiết lập ngân sách thành công.");
        setIsModalOpen(false);
        setEditingBudget(null);
        if (formMonth !== selectedMonth || formYear !== selectedYear) {
          setSelectedMonth(formMonth);
          setSelectedYear(formYear);
        } else {
          await fetchBudgets(selectedMonth, selectedYear);
        }
      }
    } catch (err) {
      if (isAxiosError(err)) {
        setModalError(
          err.response?.data?.errors?.[0] ||
            err.response?.data?.message ||
            "Không thể lưu ngân sách."
        );
      } else {
        setModalError("Có lỗi xảy ra. Vui lòng thử lại.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (budget: Budget) => {
    const categoryName = getCategoryName(budget.category);
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa ngân sách "${categoryName}" tháng ${budget.month}/${budget.year} không?`
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      setDeletingId(budget._id);
      await budgetService.remove(budget._id);
      setSuccess("Xóa ngân sách thành công.");
      await fetchBudgets(selectedMonth, selectedYear);
    } catch (err) {
      if (isAxiosError(err)) {
        setError(
          err.response?.data?.errors?.[0] ||
            err.response?.data?.message ||
            "Không thể xóa ngân sách."
        );
      } else {
        setError("Có lỗi xảy ra. Vui lòng thử lại.");
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản lý ngân sách</h1>
          <p className="mt-1 text-sm text-slate-500">
            Thiết lập hạn mức và theo dõi tiến độ chi tiêu theo từng tháng
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-green-700"
        >
          <Plus className="h-4 w-4" />
          Thiết lập ngân sách
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-2">
          <label htmlFor="filter-month" className="text-sm font-medium text-slate-900">
            Tháng
          </label>
          <select
            id="filter-month"
            value={selectedMonth}
            onChange={(e) => {
              setSuccess("");
              setSelectedMonth(Number(e.target.value));
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20"
          >
            {MONTHS.map((m) => (
              <option key={m} value={m}>
                Tháng {m}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="filter-year" className="text-sm font-medium text-slate-900">
            Năm
          </label>
          <select
            id="filter-year"
            value={selectedYear}
            onChange={(e) => {
              setSuccess("");
              setSelectedYear(Number(e.target.value));
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Đang tải danh sách ngân sách...
        </div>
      ) : budgets.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
            <PiggyBank className="h-6 w-6" />
          </div>
          <p className="text-base font-medium text-slate-900">
            Chưa có ngân sách cho tháng {selectedMonth}/{selectedYear}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Nhấn nút Thiết lập ngân sách để đặt hạn mức cho danh mục chi tiêu.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {budgets.map((budget) => {
            const spent = budget.spent ?? 0;
            const remaining = budget.remaining ?? budget.limit - spent;
            const percentage = budget.percentage ?? 0;
            const isOver = Boolean(budget.isOverBudget) || percentage > 100;
            const isWarning = !isOver && percentage >= 80;

            const barColorClass = isOver
              ? "bg-red-500"
              : isWarning
                ? "bg-amber-500"
                : "bg-green-600";

            const badgeColorClass = isOver
              ? "bg-red-50 text-red-600"
              : isWarning
                ? "bg-amber-50 text-amber-700"
                : "bg-green-50 text-green-700";

            const statusLabel = isOver
              ? "Vượt hạn mức"
              : isWarning
                ? "Gần chạm hạn mức"
                : "Trong hạn mức";

            const barWidth = Math.min(Math.max(percentage, 0), 100);

            return (
              <div
                key={budget._id}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-slate-900">
                      {getCategoryName(budget.category)}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-slate-500">
                        Tháng {budget.month}/{budget.year}
                      </span>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeColorClass}`}
                      >
                        {statusLabel}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(budget)}
                      aria-label="Sửa ngân sách"
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(budget)}
                      disabled={deletingId === budget._id}
                      aria-label="Xóa ngân sách"
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Tiến độ sử dụng</span>
                    <span className="font-semibold text-slate-900">{percentage}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${barColorClass}`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
                  <div>
                    <p className="text-xs text-slate-500">Đã chi</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {formatCurrency(spent)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Hạn mức</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {formatCurrency(budget.limit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Còn lại</p>
                    <p
                      className={`mt-0.5 text-sm font-semibold ${
                        remaining < 0 ? "text-red-600" : "text-green-600"
                      }`}
                    >
                      {formatCurrency(remaining)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingBudget ? "Cập nhật hạn mức ngân sách" : "Thiết lập ngân sách mới"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Đóng"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="budget-category"
                  className="mb-1.5 block text-sm font-medium text-slate-900"
                >
                  Danh mục chi tiêu
                </label>
                <select
                  id="budget-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  disabled={Boolean(editingBudget)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                >
                  {expenseCategories.length === 0 ? (
                    <option value="">Chưa có danh mục chi tiêu</option>
                  ) : (
                    expenseCategories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="budget-month"
                    className="mb-1.5 block text-sm font-medium text-slate-900"
                  >
                    Tháng
                  </label>
                  <select
                    id="budget-month"
                    value={formMonth}
                    onChange={(e) => setFormMonth(Number(e.target.value))}
                    disabled={Boolean(editingBudget)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    {MONTHS.map((m) => (
                      <option key={m} value={m}>
                        Tháng {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="budget-year"
                    className="mb-1.5 block text-sm font-medium text-slate-900"
                  >
                    Năm
                  </label>
                  <select
                    id="budget-year"
                    value={formYear}
                    onChange={(e) => setFormYear(Number(e.target.value))}
                    disabled={Boolean(editingBudget)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="budget-limit"
                  className="mb-1.5 block text-sm font-medium text-slate-900"
                >
                  Hạn mức (VND)
                </label>
                <input
                  id="budget-limit"
                  type="number"
                  min="1"
                  step="any"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  placeholder="Ví dụ: 3000000"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50 disabled:opacity-60"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? "Đang lưu..."
                    : editingBudget
                      ? "Lưu thay đổi"
                      : "Thiết lập"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budgets;
