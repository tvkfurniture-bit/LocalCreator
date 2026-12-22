import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { getTranslations } from '../../i18n/translations';
import type { CurrencyCode } from '../../types';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const { user, isAuthenticated, lang, setLang, currency, setCurrency, theme, toggleTheme, logout } =
    useAuth();
  const t = getTranslations(lang);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [joinMenuOpen, setJoinMenuOpen] = useState(false);
  const joinMenuRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { path: '/', label: t.nav.home },
    { path: '/how-it-works', label: t.nav.howItWorks },
    { path: '/pricing', label: t.nav.pricing },
    { path: '/about', label: t.nav.about },
    { path: '/contact', label: t.nav.contact },
    { path: '/faqs', label: t.nav.faqs },
  ];

  useEffect(() => {
    if (!joinMenuOpen) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (joinMenuRef.current && !joinMenuRef.current.contains(e.target as Node)) {
        setJoinMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setJoinMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [joinMenuOpen]);

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'Admin') return '/admin';
    if (user.role === 'Creator') return '/creator';
    return '/brand';
  };

  const handleLinkClick = (path: string) => {
    setMobileOpen(false);
    setJoinMenuOpen(false);
    onNavigate(path);
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    onNavigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur-md dark:border-neutral-800 dark:bg-[#0F0F0F]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo (Original Local Creator Play + Pin Emblem) */}
        <button
          type="button"
          onClick={() => handleLinkClick('/')}
          className="flex shrink-0 items-center gap-2.5 text-left focus-visible:outline-2"
          aria-label={`${APP_CONFIG.brandName} Home`}
        >
          <span className="flex h-9 w-11 items-center justify-center rounded-xl bg-[#FF0000] shadow-xs">
            <svg viewBox="0 0 28 20" className="h-5 w-6" aria-hidden="true">
              <path d="M11.5 4.5L19.5 10L11.5 15.5V4.5Z" fill="#FFFFFF" />
              <circle cx="6.5" cy="10" r="2.2" fill="#FFFFFF" fillOpacity="0.9" />
            </svg>
          </span>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-neutral-900 dark:text-white">
              {APP_CONFIG.brandName}
            </span>
            <span className="block font-mono-nums text-[10px] font-semibold tracking-wider text-neutral-500 dark:text-neutral-400">
              GLOBAL · LOCAL
            </span>
          </div>
        </button>

        {/* Desktop Public Navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active =
              currentPath === link.path ||
              (link.path === '/pricing' && currentPath.startsWith('/services/'));
            return (
              <button
                key={link.path}
                type="button"
                onClick={() => handleLinkClick(link.path)}
                className={`rounded-full px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? 'yt-chip-active'
                    : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-[#272727]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Multi-Currency Selector */}
          <select
            aria-label="Select display currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="min-h-[40px] rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 font-mono-nums text-xs font-bold text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#212121] dark:text-neutral-200 dark:hover:bg-[#2F2F2F]"
          >
            {APP_CONFIG.currency.supportedCodes.map((code) => (
              <option key={code} value={code}>
                {code} ({APP_CONFIG.currency.symbols[code]})
              </option>
            ))}
          </select>

          {/* Language Switcher (EN / বাংলা) */}
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
            aria-label="Switch language between English and Bengali"
            className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-bold text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#212121] dark:text-neutral-200 dark:hover:bg-[#2F2F2F]"
          >
            <Globe className="h-3.5 w-3.5 text-[#FF0000]" />
            <span className="hidden sm:inline">{lang === 'en' ? 'বাংলা' : 'EN'}</span>
          </button>

          {/* Theme Switcher (YouTube Light / Dark Studio) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.nav.themeLight : t.nav.themeDark}
            title={theme === 'dark' ? t.nav.themeLight : t.nav.themeDark}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#212121] dark:text-neutral-200 dark:hover:bg-[#2F2F2F]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Desktop Auth Buttons */}
          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated && user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleLinkClick(getDashboardPath())}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FF0000] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#CC0000]"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>{t.nav.dashboard}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLinkClick('/settings')}
                  aria-label="Account Settings"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-[#272727]"
                >
                  <Settings className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label={t.nav.logout}
                  title={t.nav.logout}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-[#272727]"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleLinkClick('/login')}
                  className="inline-flex min-h-[40px] items-center rounded-full border border-neutral-300 px-4 py-2 text-xs font-bold text-neutral-900 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-white dark:hover:bg-[#272727]"
                >
                  {t.nav.login}
                </button>
                <div className="relative" ref={joinMenuRef}>
                  <button
                    type="button"
                    onClick={() => setJoinMenuOpen((v) => !v)}
                    aria-expanded={joinMenuOpen}
                    aria-haspopup="true"
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-full bg-[#FF0000] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#CC0000]"
                  >
                    <span>{t.common.getStarted}</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  {joinMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-xl dark:border-neutral-800 dark:bg-[#212121]"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleLinkClick('/register/brand')}
                        className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold text-neutral-900 hover:bg-neutral-100 dark:text-white dark:hover:bg-[#2F2F2F]"
                      >
                        <span>{t.nav.registerBrand}</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleLinkClick('/register/creator')}
                        className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold text-neutral-900 hover:bg-neutral-100 dark:text-white dark:hover:bg-[#2F2F2F]"
                      >
                        <span>{t.nav.applyCreator}</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-neutral-800 hover:bg-neutral-100 lg:hidden dark:text-neutral-100 dark:hover:bg-[#272727]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 pb-5 pt-3 lg:hidden dark:border-neutral-800 dark:bg-[#0F0F0F]">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => {
              const active = currentPath === link.path;
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => handleLinkClick(link.path)}
                  className={`flex min-h-[44px] items-center rounded-xl px-4 text-left text-sm font-semibold ${
                    active
                      ? 'yt-chip-active'
                      : 'text-neutral-800 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-[#212121]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-neutral-200 pt-4 dark:border-neutral-800">
            {isAuthenticated && user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleLinkClick(getDashboardPath())}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#FF0000] px-4 text-sm font-bold text-white"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>
                    {t.nav.dashboard} ({user.role})
                  </span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleLinkClick('/settings')}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-neutral-300 text-xs font-semibold text-neutral-800 dark:border-neutral-700 dark:text-neutral-200"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-neutral-300 text-xs font-semibold text-rose-600 dark:border-neutral-700 dark:text-rose-400"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{t.nav.logout}</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleLinkClick('/register/brand')}
                  className="flex min-h-[44px] items-center justify-center rounded-full bg-[#FF0000] px-4 text-sm font-bold text-white"
                >
                  {t.nav.registerBrand}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleLinkClick('/register/creator')}
                    className="flex min-h-[44px] items-center justify-center rounded-full bg-[#0F0F0F] px-3 text-xs font-bold text-white dark:bg-[#272727]"
                  >
                    {t.nav.applyCreator}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLinkClick('/login')}
                    className="flex min-h-[44px] items-center justify-center rounded-full border border-neutral-300 px-3 text-xs font-bold text-neutral-900 dark:border-neutral-700 dark:text-white"
                  >
                    {t.nav.login}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
