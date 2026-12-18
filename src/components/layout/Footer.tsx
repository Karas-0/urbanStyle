import { Link } from 'react-router-dom';
import { Globe, Share2, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-dark-900 border-t border-dark-800 mt-24">

      {/* Newsletter */}
      <div className="border-b border-dark-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="font-display text-2xl text-dark-50 mb-3">
              Join Our Community
            </h3>
            <p className="text-dark-400 text-sm mb-8">
              Subscribe to get exclusive offers, style tips, and early access to new collections.
            </p>
            <div className="flex gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-dark-100 text-sm placeholder:text-dark-500 focus:outline-none focus:border-accent transition-colors"
              />
              <button className="bg-accent hover:bg-accent/90 text-dark-900 text-sm font-semibold px-6 py-3 rounded-lg transition-colors whitespace-nowrap">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div>
            <Link to="/" className="inline-block mb-4">
              <span className="font-display text-2xl text-dark-50 tracking-tight">UrbanStyle</span>
            </Link>
            <p className="text-dark-400 text-sm mb-6">
              Redefining contemporary fashion with timeless elegance and modern sophistication.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full border border-dark-700 hover:border-accent flex items-center justify-center transition-colors group"
              >
                <Share2 className="w-4 h-4 text-dark-400 group-hover:text-accent transition-colors" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full border border-dark-700 hover:border-accent flex items-center justify-center transition-colors group"
              >
                <Globe className="w-4 h-4 text-dark-400 group-hover:text-accent transition-colors" />
              </a>
              <a
                href="mailto:hello@urbanstyle.com"
                aria-label="Email"
                className="w-9 h-9 rounded-full border border-dark-700 hover:border-accent flex items-center justify-center transition-colors group"
              >
                <Mail className="w-4 h-4 text-dark-400 group-hover:text-accent transition-colors" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-accent text-xs tracking-[0.2em] uppercase font-medium mb-5">Shop</h4>
            <ul className="space-y-3">
              {[
                ['/shop?gender=women', 'Women'],
                ['/shop?gender=men', 'Men'],
                ['/shop?category=accessories', 'Accessories'],
                ['/shop', 'New Arrivals'],
                ['/shop', 'Sale'],
              ].map(([path, label]) => (
                <li key={label}>
                  <Link to={path} className="text-dark-400 hover:text-accent text-sm transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-accent text-xs tracking-[0.2em] uppercase font-medium mb-5">Company</h4>
            <ul className="space-y-3">
              {[
                ['/about', 'About Us'],
                ['/', 'Careers'],
                ['/', 'Press'],
                ['/', 'Sustainability'],
              ].map(([path, label]) => (
                <li key={label}>
                  <Link to={path} className="text-dark-400 hover:text-accent text-sm transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-accent text-xs tracking-[0.2em] uppercase font-medium mb-5">Help</h4>
            <ul className="space-y-3">
              {[
                ['/', 'Customer Service'],
                ['/', 'Shipping & Returns'],
                ['/', 'Size Guide'],
                ['/', 'Track Order'],
                ['/', 'FAQ'],
              ].map(([path, label]) => (
                <li key={label}>
                  <Link to={path} className="text-dark-400 hover:text-accent text-sm transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-dark-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-dark-500 text-xs">
              © {new Date().getFullYear()} UrbanStyle. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link to="/" className="text-dark-500 hover:text-dark-400 text-xs transition-colors">
                Privacy Policy
              </Link>
              <Link to="/" className="text-dark-500 hover:text-dark-400 text-xs transition-colors">
                Terms of Service
              </Link>
              <Link to="/auth/login" className="text-dark-600 hover:text-dark-500 text-xs transition-colors">
                Admin
              </Link>
            </div>
          </div>
        </div>
      </div>

    </footer>
  );
}
