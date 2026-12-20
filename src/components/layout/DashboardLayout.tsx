import { useState, type ReactNode } from 'react';
import { Bell, Check, Home, LogOut, Menu, Moon, Settings, Sun, X } from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import type { NotificationRecord } from '../../types';
import { formatDateTimeIST } from '../../utils/formatters';

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  badgeCount?: number;
}

interface DashboardLayoutProps {
  title: string;
  subtitle?: string;
  navItems: DashboardNavItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  onNavigate: (path: string) => void;
  notifications?: NotificationRecord[];
  onMarkNotificationRead?: (notificationId: string) => void;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function DashboardLayout({
  title,
  subtitle,
  navItems,
  activeTab,
  onTabChange,
  onNavigate,
  notifications = [],
  onMarkNotificationRead,
  headerActions,
  children,
}: DashboardLayoutProps) {
  const { user, theme, toggleTheme, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleSelectTab = (tabId: string) => {
    setSidebarOpen(false);
    onTabChange(tabId);
  };

  const handleLogout = async () => {
    await logout();
    onNavigate('/');
  };

  return (
    <div className="min-h-dvh bg-[#F9F9F9] text-neutral-900 dark:bg-[#0F0F0F] dark:text-neutral-100">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur-md dark:border-neutral-800 dark:bg-[#181818]/95">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle workspace sidebar"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 hover:bg-neutral-100 lg:hidden dark:text-neutral-200 dark:hover:bg-[#272727]"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex items-center gap-2 text-left"
              title="Back to Public Site"
            >
              <span className="flex h-8 w-10 items-center justify-center rounded-xl bg-[#FF0000]">
                <svg viewBox="0 0 28 20" className="h-4 w-5" aria-hidden="true">
                  <path d="M11.5 4.5L19.5 10L11.5 15.5V4.5Z" fill="#FFFFFF" />
                  <circle cx="6.5" cy="10" r="2.2" fill="#FFFFFF" fillOpacity="0.9" />
                </svg>
              </span>
              <div className="hidden sm:block">
                <span className="block text-sm font-extrabold tracking-tight text-neutral-900 dark:text-white">
                  {APP_CONFIG.brandName} Studio
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#FF0000]">
                  {user?.role || 'Member'} Workspace
                </span>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              title="Public Website"
              aria-label="View Public Website"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-[#272727]"
            >
              <Home className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light/Dark Studio Theme"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-[#272727]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-[#272727]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="font-mono-nums absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF0000] px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-[#212121]">
                  <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
                      Notifications ({unreadCount} unread)
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-80 divide-y divide-neutral-100 overflow-y-auto dark:divide-neutral-800">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.slice(0, 10).map((n) => (
                        <div
                          key={n.notificationId}
                          className={`flex items-start gap-2.5 px-4 py-3 ${
                            n.isRead ? 'opacity-70' : 'bg-red-50/40 dark:bg-red-950/15'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-neutral-900 dark:text-white">
                              {n.title}
                            </p>
                            <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-300">
                              {n.message}
                            </p>
                            <p className="mt-1 text-[10px] text-neutral-400">
                              {formatDateTimeIST(n.createdAt)}
                            </p>
                          </div>
                          {!n.isRead && onMarkNotificationRead && (
                            <button
                              type="button"
                              onClick={() => onMarkNotificationRead(n.notificationId)}
                              title="Mark as read"
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 hover:bg-emerald-500 hover:text-white dark:bg-[#2F2F2F] dark:text-neutral-300"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/settings')}
              title="Account Settings & Support"
              aria-label="Account Settings & Support"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-[#272727]"
            >
              <Settings className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              title="Sign Out"
              aria-label="Sign Out"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-neutral-200 px-3 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-[#272727]"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Mobile Quick-Scroll Tab Strip (YouTube Chip Navigation) */}
        <div className="flex gap-2 overflow-x-auto border-t border-neutral-200 px-4 py-2 lg:hidden no-scrollbar dark:border-neutral-800">
          {navItems.map((item) => {
            const active = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active ? 'yt-chip-active' : 'yt-chip'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                  <span className="font-mono-nums rounded-full bg-[#FF0000] px-1.5 py-0.2 text-[10px] text-white">
                    {item.badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-neutral-200 bg-white lg:block dark:border-neutral-800 dark:bg-[#181818]">
          <div className="sticky top-16 flex h-[calc(100dvh-4rem)] flex-col justify-between p-3">
            <nav className="space-y-1 overflow-y-auto" aria-label="Workspace navigation">
              {navItems.map((item) => {
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                      active
                        ? 'bg-neutral-100 text-[#FF0000] dark:bg-[#272727] dark:text-white'
                        : 'text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-[#212121]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span className={active ? 'text-[#FF0000]' : 'text-neutral-500 dark:text-neutral-400'}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                      <span className="font-mono-nums rounded-full bg-[#FF0000] px-2 py-0.5 text-[10px] font-bold text-white">
                        {item.badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-neutral-200 pt-3 dark:border-neutral-800">
              <div className="rounded-xl bg-neutral-50 p-3 dark:bg-[#212121]">
                <p className="truncate text-xs font-bold text-neutral-900 dark:text-white">
                  {user?.fullName || 'Authenticated User'}
                </p>
                <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                  {user?.email}
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Slide-Over Sidebar Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/60"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col justify-between bg-white p-4 shadow-2xl dark:bg-[#181818]">
              <div>
                <div className="mb-4 flex items-center justify-between border-b border-neutral-200 pb-3 dark:border-neutral-800">
                  <span className="text-sm font-extrabold text-neutral-900 dark:text-white">
                    {APP_CONFIG.brandName} ({user?.role})
                  </span>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close sidebar"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-neutral-100 dark:hover:bg-[#272727]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const active = item.id === activeTab;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectTab(item.id)}
                        className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 text-sm font-semibold ${
                          active
                            ? 'bg-neutral-100 text-[#FF0000] dark:bg-[#272727] dark:text-white'
                            : 'text-neutral-700 dark:text-neutral-300'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          {item.icon}
                          <span>{item.label}</span>
                        </span>
                        {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                          <span className="font-mono-nums rounded-full bg-[#FF0000] px-2 py-0.5 text-[10px] text-white">
                            {item.badgeCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-neutral-300 text-xs font-bold text-rose-600 dark:border-neutral-700 dark:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </aside>
          </div>
        )}

        {/* Main Workspace Canvas */}
        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h1 className="truncate text-xl font-extrabold tracking-tight text-neutral-900 sm:text-2xl dark:text-white">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{subtitle}</p>
                )}
              </div>
              {headerActions && <div className="flex flex-wrap gap-2">{headerActions}</div>}
            </div>

            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
