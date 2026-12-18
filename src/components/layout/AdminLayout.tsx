import { useState } from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LayoutDashboard, Package, ShoppingBag, LogOut, ChevronRight, Menu } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/products', label: 'Products', icon: Package },
  { path: '/admin/orders', label: 'Orders', icon: ShoppingBag },
];

interface SidebarProps {
  email: string;
  isActive: (path: string) => boolean;
  onClose: () => void;
  onSignOut: () => void;
}

function Sidebar({ email, isActive, onClose, onSignOut }: SidebarProps) {
  return (
    <>
      {/* Logo */}
      <div className="p-5 border-b border-dark-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-accent/10 border border-accent/30 flex items-center justify-center flex-shrink-0">
            <span className="font-display text-accent text-sm font-bold">U</span>
          </div>
          <div>
            <div className="text-dark-50 font-display text-base leading-none">UrbanStyle</div>
            <div className="text-accent text-[9px] tracking-[0.2em] uppercase mt-0.5">Admin Portal</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
            <li key={path}>
              <Link
                to={path}
                onClick={onClose}
                className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${isActive(path)
                    ? 'bg-accent/10 text-accent border border-accent/20'
                    : 'text-dark-400 hover:text-dark-50 hover:bg-dark-800'
                  }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {label}
                </span>
                {isActive(path) && <ChevronRight className="w-3 h-3 flex-shrink-0" />}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* User / Logout */}
      <div className="p-3 border-t border-dark-800">
        <div className="bg-accent/5 border border-accent/20 rounded-lg px-3 py-2.5 mb-2">
          <p className="text-accent text-xs font-medium truncate">{email}</p>
          <p className="text-dark-600 text-[10px] mt-0.5">Administrator</p>
        </div>
        <button
          onClick={onSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-dark-400 hover:text-red-400 hover:bg-red-500/5 rounded-lg transition-all"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </>
  );
}

export function AdminLayout() {
  const { user, loading, signOut } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-dark-800 border-t-accent animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth/login" replace />;

  const isActive = (path: string) =>
    path === '/admin'
      ? location.pathname === '/admin'
      : location.pathname.startsWith(path);

  const sidebarProps: SidebarProps = {
    email: user.email ?? '',
    isActive,
    onClose: () => setSidebarOpen(false),
    onSignOut: signOut,
  };

  return (
    <div className="min-h-screen bg-dark-900 flex">

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 bg-dark-950 border-r border-dark-800 flex-col flex-shrink-0">
        <Sidebar {...sidebarProps} />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-dark-950 border-r border-dark-800 flex flex-col flex-shrink-0">
            <Sidebar {...sidebarProps} />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-auto">

        {/* Mobile top bar */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-dark-950 border-b border-dark-800 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-dark-400 hover:text-dark-50 hover:bg-dark-800 transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-accent/10 border border-accent/30 flex items-center justify-center">
              <span className="font-display text-accent text-xs font-bold">U</span>
            </div>
            <span className="font-display text-dark-50 text-base">UrbanStyle Admin</span>
          </div>
        </header>

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
