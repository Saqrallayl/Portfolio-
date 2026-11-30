import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Briefcase,
  FlaskConical,
  Home,
  Lock,
  Mail,
  Menu,
  Moon,
  Sun,
  User,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { BrandMark } from './BrandMark';

export const Navbar: React.FC = () => {
  const { data, theme, toggleTheme } = usePortfolio();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const navItems = data?.navigation?.length
    ? data.navigation
    : [
        { id: 1, label: 'Home', path: '/', visible: true, sort_order: 1 },
        { id: 2, label: 'Work', path: '/work', visible: true, sort_order: 2 },
        { id: 3, label: 'Lab', path: '/lab', visible: true, sort_order: 3 },
        { id: 4, label: 'About', path: '/about', visible: true, sort_order: 4 },
        { id: 5, label: 'Now', path: '/now', visible: true, sort_order: 5 },
        { id: 6, label: 'Contact', path: '/contact', visible: true, sort_order: 6 },
      ];

  const siteName = data?.siteSettings?.site_name || 'ABDULFATAH USMAN';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[#F4F1EA]/92 dark:bg-[#11110F]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <Link
            to="/"
            className="inline-flex items-center gap-3 text-[#11110F] dark:text-[#F4F1EA] whitespace-nowrap shrink-0 group"
            aria-label={`${siteName} Home`}
          >
            <BrandMark className="text-2xl leading-none" />
            <span className="inline-block h-4 w-px bg-[var(--border-hairline)]" aria-hidden="true" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.18em] uppercase text-[#11110F]/85 dark:text-[#F4F1EA]/85 group-hover:text-[#B85C38] transition-colors whitespace-nowrap">
              {siteName}
            </span>
          </Link>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 lg:gap-2"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#11110F] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#11110F]'
                      : 'text-[#5C5850] dark:text-[#A8A298] hover:text-[#11110F] dark:hover:text-[#F4F1EA]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Theme Switch & Understated Admin Action */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'ivory' ? 'Switch to Obsidian dark surface' : 'Switch to Warm Ivory light surface'}
              className="w-9 h-9 rounded-full flex items-center justify-center border border-[var(--border-hairline)] text-[#5C5850] dark:text-[#A8A298] hover:text-[#B85C38] hover:border-[#B85C38]/50 transition-colors shrink-0"
            >
              {theme === 'ivory' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--border-hairline)] text-xs font-medium text-[#11110F] dark:text-[#F4F1EA] hover:border-[#B85C38] hover:text-[#B85C38] transition-colors whitespace-nowrap shrink-0"
            >
              <Lock className="w-3.5 h-3.5 text-[#B85C38]" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="min-h-[40px] px-3.5 rounded-full border border-[var(--border-hairline)] inline-flex items-center gap-2 text-xs font-medium text-[#11110F] dark:text-[#F4F1EA]"
            >
              <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
              {mobileMenuOpen ? (
                <X className="w-4 h-4 text-[#B85C38]" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4 text-[#B85C38]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--border-hairline)] bg-[#F4F1EA] dark:bg-[#11110F] px-4 py-5 space-y-4">
            <nav aria-label="Mobile menu links" className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `min-h-[44px] px-4 rounded-xl flex items-center text-sm font-medium border transition-colors ${
                      isActive
                        ? 'bg-[#11110F] text-[#F4F1EA] border-[#11110F] dark:bg-[#F4F1EA] dark:text-[#11110F]'
                        : 'border-[var(--border-hairline)] text-[#11110F] dark:text-[#F4F1EA]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="min-h-[44px] flex-1 px-4 rounded-xl border border-[var(--border-hairline)] inline-flex items-center justify-center gap-2 text-xs font-medium text-[#11110F] dark:text-[#F4F1EA]"
              >
                {theme === 'ivory' ? <Moon className="w-4 h-4 text-[#B85C38]" /> : <Sun className="w-4 h-4 text-[#B85C38]" />}
                <span>{theme === 'ivory' ? 'Obsidian Mode' : 'Ivory Mode'}</span>
              </button>

              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] flex-1 px-4 rounded-xl bg-[#11110F] dark:bg-[#F4F1EA] text-[#F4F1EA] dark:text-[#11110F] inline-flex items-center justify-center gap-2 text-xs font-medium"
              >
                <Lock className="w-3.5 h-3.5 text-[#B85C38]" aria-hidden="true" />
                <span>Studio Admin</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Tab Bar (5 primary thumb destinations, 60px high <= 15% sticky budget) */}
      <nav
        aria-label="Bottom mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-15 bg-[#11110F]/95 backdrop-blur-md border-t border-[#F4F1EA]/12 grid grid-cols-5 items-center px-1"
      >
        {[
          { label: 'Home', path: '/', icon: Home },
          { label: 'Work', path: '/work', icon: Briefcase },
          { label: 'Lab', path: '/lab', icon: FlaskConical },
          { label: 'About', path: '/about', icon: User },
          { label: 'Contact', path: '/contact', icon: Mail },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              end={tab.path === '/'}
              className={({ isActive }) =>
                `min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-[#B85C38]' : 'text-[#A8A298] hover:text-[#F4F1EA]'
                }`
              }
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
};
