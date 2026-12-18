import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingBag, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cartApi } from '../../lib/cartApi';

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setIsOpen(false); }, [location]);

  // Load cart count on mount and after navigation
  useEffect(() => {
    cartApi.getCart()
      .then((items) => setCartCount(items.reduce((sum, item) => sum + item.quantity, 0)))
      .catch(() => setCartCount(0));
  }, [location.pathname]);

  const isActive = (path: string) => location.pathname === path;

  const links = [
    { path: '/', label: 'Home' },
    { path: '/shop', label: 'Shop' },
    { path: '/about', label: 'About' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled || isOpen
          ? 'bg-dark-900/98 backdrop-blur-md border-b border-dark-800'
          : 'bg-transparent'
        }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px]">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-9 h-9 rounded-md bg-gradient-to-br from-accent to-accent/60 flex items-center justify-center group-hover:scale-105 transition-transform">
              <span className="font-display text-dark-900 text-lg font-bold leading-none">U</span>
            </div>
            <span className="font-display text-dark-50 text-lg tracking-tight font-semibold hidden sm:block">
              UrbanStyle
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-8">
            {links.map(({ path, label }) => (
              <Link
                key={path}
                to={path}
                className={`text-sm font-medium tracking-wide transition-colors ${isActive(path) ? 'text-accent' : 'text-dark-300 hover:text-dark-50'
                  }`}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Right icons */}
          <div className="flex items-center gap-1 md:gap-2">
            {/* Cart */}
            <Link
              to="/cart"
              className="relative p-2 rounded-lg text-dark-300 hover:text-dark-50 hover:bg-dark-800 transition-all"
              aria-label={`Shopping cart${cartCount > 0 ? ` (${cartCount} items)` : ''}`}
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-accent text-dark-900 text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {/* Account (desktop) */}
            <Link
              to="/auth/login"
              className="hidden md:flex p-2 rounded-lg text-dark-300 hover:text-dark-50 hover:bg-dark-800 transition-all"
              aria-label="Account"
            >
              <User className="w-5 h-5" />
            </Link>

            {/* Hamburger (mobile) */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg text-dark-300 hover:text-dark-50 hover:bg-dark-800 transition-colors"
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden border-t border-dark-800 bg-dark-900/98 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-5 py-5 space-y-1">
            {links.map(({ path, label }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center px-3 py-3 rounded-lg text-base font-medium transition-colors ${isActive(path)
                    ? 'text-accent bg-accent/5'
                    : 'text-dark-300 hover:text-dark-50 hover:bg-dark-800'
                  }`}
              >
                {label}
              </Link>
            ))}
            <div className="pt-3 border-t border-dark-800 mt-3">
              <Link
                to="/cart"
                className="flex items-center gap-2 px-3 py-3 rounded-lg text-base font-medium text-dark-300 hover:text-dark-50 hover:bg-dark-800 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                Cart
                {cartCount > 0 && (
                  <span className="ml-auto bg-accent text-dark-900 text-xs font-bold px-2 py-0.5 rounded-full">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link
                to="/auth/login"
                className="flex items-center gap-2 px-3 py-3 rounded-lg text-base font-medium text-dark-300 hover:text-dark-50 hover:bg-dark-800 transition-colors"
              >
                <User className="w-4 h-4" />
                Account
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
