import { useState } from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LayoutDashboard, UtensilsCrossed, ShoppingBag, LogOut, ChevronRight, Menu } from 'lucide-react';

export function AdminLayout() {
  const { user, loading, signOut } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#2A2A2A] border-t-[#C9A050] animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth/login" replace />;

  const isActive = (path: string) =>
    path === '/admin'
      ? location.pathname === '/admin'
      : location.pathname.startsWith(path);

  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/dishes', label: 'Menu & Dishes', icon: UtensilsCrossed },
    { path: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  ];

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="p-5 border-b border-[#1E1E1E]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full border border-[#C9A050]/60 flex items-center justify-center flex-shrink-0">
            <span className="font-display text-[#C9A050] text-sm font-bold">S</span>
          </div>
          <div>
            <div className="text-[#F5F5F5] font-display text-base leading-none">Savoria</div>
            <div className="text-[#C9A050] text-[9px] tracking-[0.2em] uppercase mt-0.5">Management Portal</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3">
        <ul className="space-y-1">
          {navItems.map(({ path, label, icon: Icon }) => (
            <li key={path}>
              <Link
                to={path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${isActive(path)
                  ? 'bg-[#C9A050]/10 text-[#C9A050] border border-[#C9A050]/20'
                  : 'text-[#6B6B6B] hover:text-[#F5F5F5] hover:bg-[#1A1A1A]'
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
      <div className="p-3 border-t border-[#1E1E1E]">
        <div className="bg-[#C9A050]/5 border border-[#C9A050]/20 rounded-lg px-3 py-2.5 mb-2">
          <p className="text-[#C9A050] text-xs font-medium truncate">{user.email}</p>
          <p className="text-[#3A3A3A] text-[10px] mt-0.5">Administrator</p>
        </div>
        <button
          onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-[#6B6B6B] hover:text-red-400 hover:bg-red-500/5 rounded-lg transition-all"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#0D0D0D] flex">

      {/* ── Desktop sidebar (always visible ≥ lg) ── */}
      <aside className="hidden lg:flex w-60 bg-[#111111] border-r border-[#1E1E1E] flex-col flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* ── Mobile sidebar overlay ── */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          {/* Drawer */}
          <aside className="relative z-10 w-64 bg-[#111111] border-r border-[#1E1E1E] flex flex-col flex-shrink-0">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-auto">

        {/* Mobile top bar */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-[#111111] border-b border-[#1E1E1E] sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-[#6B6B6B] hover:text-[#F5F5F5] hover:bg-[#1A1A1A] transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full border border-[#C9A050]/60 flex items-center justify-center">
              <span className="font-display text-[#C9A050] text-xs font-bold">S</span>
            </div>
            <span className="font-display text-[#F5F5F5] text-base">Savoria Admin</span>
          </div>
        </header>

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
