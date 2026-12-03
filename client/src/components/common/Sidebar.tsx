import { NavLink } from 'react-router-dom';
import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  PiggyBank,
  Tags,
  User,
  Wallet,
  X,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  {
    label: 'Tổng quan',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Giao dịch',
    path: '/transactions',
    icon: ArrowLeftRight,
  },
  {
    label: 'Danh mục',
    path: '/categories',
    icon: Tags,
  },
  {
    label: 'Ngân sách',
    path: '/budgets',
    icon: PiggyBank,
  },
  {
    label: 'Báo cáo',
    path: '/reports',
    icon: BarChart3,
  },
  {
    label: 'Hồ sơ',
    path: '/profile',
    icon: User,
  },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-surface border-r border-border flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold text-text-primary tracking-tight">
              Team Finance
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-secondary hover:bg-slate-100 lg:hidden cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary text-white shadow-xs'
                      : 'text-text-secondary hover:bg-slate-100 hover:text-text-primary'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="px-3 py-2.5 rounded-xl bg-background text-xs text-text-secondary">
            Quản lý tài chính cá nhân thông minh & trực quan
          </div>
        </div>
      </aside>
    </>
  );
}