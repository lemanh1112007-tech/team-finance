import { useState, useEffect, type FormEvent } from "react";
import { isAxiosError } from "axios";
import {
  Briefcase,
  Car,
  Gamepad2,
  HeartPulse,
  Home,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  Utensils,
  Wallet,
  X,
} from "lucide-react";
import { categoryService } from "../../services/categoryService";
import type { Category, TransactionType } from "../../types";

type FilterTab = "all" | TransactionType;

const ICON_OPTIONS = [
  { value: "Utensils", label: "Ăn uống" },
  { value: "ShoppingBag", label: "Mua sắm" },
  { value: "Car", label: "Di chuyển" },
  { value: "Home", label: "Nhà ở" },
  { value: "HeartPulse", label: "Sức khỏe" },
  { value: "Gamepad2", label: "Giải trí" },
  { value: "Wallet", label: "Ví tiền" },
  { value: "Briefcase", label: "Công việc" },
];

const renderCategoryIcon = (iconName: string) => {
  switch (iconName) {
    case "Utensils":
      return <Utensils className="h-5 w-5" />;
    case "ShoppingBag":
      return <ShoppingBag className="h-5 w-5" />;
    case "Car":
      return <Car className="h-5 w-5" />;
    case "Home":
      return <Home className="h-5 w-5" />;
    case "HeartPulse":
      return <HeartPulse className="h-5 w-5" />;
    case "Gamepad2":
      return <Gamepad2 className="h-5 w-5" />;
    case "Briefcase":
      return <Briefcase className="h-5 w-5" />;
    case "Wallet":
    default:
      return <Wallet className="h-5 w-5" />;
  }
};

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [icon, setIcon] = useState("Wallet");
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchCategories = async (tab: FilterTab) => {
    try {
      setLoading(true);
      setError("");
      const res = await categoryService.getAll(tab === "all" ? undefined : tab);
      setCategories(res.data);
    } catch (err) {
      if (isAxiosError(err)) {
        setError(
          err.response?.data?.errors?.[0] ||
            err.response?.data?.message ||
            "Không thể tải danh sách danh mục."
        );
      } else {
        setError("Có lỗi xảy ra. Vui lòng thử lại.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories(activeTab);
  }, [activeTab]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setName("");
    setType(activeTab === "income" ? "income" : "expense");
    setIcon("Wallet");
    setModalError("");
    setIsModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    const matchedIcon = ICON_OPTIONS.some((item) => item.value === category.icon);
    setEditingCategory(category);
    setName(category.name);
    setType(category.type);
    setIcon(matchedIcon ? category.icon : "Wallet");
    setModalError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setIsModalOpen(false);
    setEditingCategory(null);
    setModalError("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setModalError("");
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setModalError("Vui lòng nhập tên danh mục.");
      return;
    }

    try {
      setSubmitting(true);
      if (editingCategory) {
        await categoryService.update(editingCategory._id, {
          name: name.trim(),
          type,
          icon,
        });
        setSuccess("Cập nhật danh mục thành công.");
      } else {
        await categoryService.create({
          name: name.trim(),
          type,
          icon,
        });
        setSuccess("Thêm danh mục thành công.");
      }
      setIsModalOpen(false);
      setEditingCategory(null);
      await fetchCategories(activeTab);
    } catch (err) {
      if (isAxiosError(err)) {
        setModalError(
          err.response?.data?.errors?.[0] ||
            err.response?.data?.message ||
            "Không thể lưu danh mục."
        );
      } else {
        setModalError("Có lỗi xảy ra. Vui lòng thử lại.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (category: Category) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa danh mục "${category.name}" không?`
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      setDeletingId(category._id);
      await categoryService.remove(category._id);
      setSuccess("Xóa danh mục thành công.");
      await fetchCategories(activeTab);
    } catch (err) {
      if (isAxiosError(err)) {
        setError(
          err.response?.data?.errors?.[0] ||
            err.response?.data?.message ||
            "Không thể xóa danh mục."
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
          <h1 className="text-2xl font-bold text-slate-900">Quản lý danh mục</h1>
          <p className="mt-1 text-sm text-slate-500">
            Phân loại các khoản thu nhập và chi tiêu của bạn
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-green-700"
        >
          <Plus className="h-4 w-4" />
          Thêm danh mục
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setSuccess("");
            setActiveTab("all");
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "all"
              ? "bg-green-600 text-white"
              : "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
          }`}
        >
          Tất cả
        </button>

        <button
          type="button"
          onClick={() => {
            setSuccess("");
            setActiveTab("expense");
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "expense"
              ? "bg-green-600 text-white"
              : "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
          }`}
        >
          Chi tiêu
        </button>

        <button
          type="button"
          onClick={() => {
            setSuccess("");
            setActiveTab("income");
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "income"
              ? "bg-green-600 text-white"
              : "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
          }`}
        >
          Thu nhập
        </button>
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
          Đang tải danh sách danh mục...
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-medium text-slate-900">Chưa có danh mục nào</p>
          <p className="mt-1 text-sm text-slate-500">
            Nhấn nút Thêm danh mục để tạo danh mục thu chi đầu tiên.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category._id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    category.type === "income"
                      ? "bg-green-50 text-green-600"
                      : "bg-red-50 text-red-500"
                  }`}
                >
                  {renderCategoryIcon(category.icon)}
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-base font-semibold text-slate-900">
                    {category.name}
                  </h2>
                  <span
                    className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      category.type === "income"
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {category.type === "income" ? "Thu nhập" : "Chi tiêu"}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditModal(category)}
                  aria-label="Sửa danh mục"
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(category)}
                  disabled={deletingId === category._id}
                  aria-label="Xóa danh mục"
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingCategory ? "Cập nhật danh mục" : "Thêm danh mục mới"}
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
                  htmlFor="category-name"
                  className="mb-1.5 block text-sm font-medium text-slate-900"
                >
                  Tên danh mục
                </label>
                <input
                  id="category-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Ăn uống, Lương tháng..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="category-type"
                  className="mb-1.5 block text-sm font-medium text-slate-900"
                >
                  Loại danh mục
                </label>
                <select
                  id="category-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as TransactionType)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20"
                >
                  <option value="expense">Chi tiêu</option>
                  <option value="income">Thu nhập</option>
                </select>
              </div>

              <div>
                <span className="mb-1.5 block text-sm font-medium text-slate-900">
                  Biểu tượng
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {ICON_OPTIONS.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setIcon(item.value)}
                      className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-medium transition-colors ${
                        icon === item.value
                          ? "border-green-600 bg-green-50 text-green-700"
                          : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      {renderCategoryIcon(item.value)}
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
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
                    : editingCategory
                      ? "Lưu thay đổi"
                      : "Thêm danh mục"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
