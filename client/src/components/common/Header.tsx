import { useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppDispatch } from '../../hooks/useRedux';
import { clearTransactions } from '../../redux/transactionSlice';

interface HeaderProps {
  onOpenMenu: () => void;
}

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Tổng quan tài chính',
  '/transactions': 'Quản lý giao dịch',
  '/categories': 'Quản lý danh mục',
  '/budgets': 'Quản lý ngân sách',
  '/reports': 'Báo cáo & Thống kê',
  '/profile': 'Hồ sơ cá nhân',
};

export default function Header({ onOpenMenu }: HeaderProps) {
  const { user, logout } = useAuth();
  const dispatch = useAppDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle = PAGE_TITLES[location.pathname] || 'Team Finance';
  const avatarInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  const handleLogout = () => {
    dispatch(clearTransactions());
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="h-16 bg-surface border-b border-border px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="p-2 rounded-xl text-text-secondary hover:bg-slate-100 lg:hidden cursor-pointer"
          aria-label="Mở menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg sm:text-xl font-bold text-text-primary">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-emerald-100 text-primary font-semibold text-sm flex items-center justify-center">
            {avatarInitial}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-medium text-text-primary leading-tight">
              {user?.name || 'Người dùng'}
            </p>
            <p className="text-xs text-text-secondary leading-tight">
              {user?.email || ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border text-sm font-medium text-text-secondary hover:text-expense hover:border-red-200 hover:bg-red-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Đăng xuất</span>
        </button>
      </div>
    </header>
  );
}