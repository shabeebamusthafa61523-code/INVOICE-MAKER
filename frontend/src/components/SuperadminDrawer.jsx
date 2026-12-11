import React, { useEffect } from 'react';
import {
  X,
  Edit3,
  Eye,
  FolderClock,
  Package,
  Users,
  Settings,
  LogOut,
  Sun,
  Moon,
  ShieldCheck
} from 'lucide-react';
import DestinLogo from './DestinLogo';

const SuperadminDrawer = ({
  isOpen,
  onClose,
  user,
  activeView,
  onNavigate,
  onOpenSaved,
  onOpenItems,
  onOpenUsers,
  savedCount = 0,
  theme = 'light',
  onChangeTheme,
  onLogout,
  settings = {}
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const navButtonClass = (isActive) =>
    `w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#111827] dark:bg-white text-white dark:text-[#111827] shadow-sm'
        : 'text-[#222222] dark:text-[#E5E7EB] hover:bg-[#F5F5F5] dark:hover:bg-[#1F2937]'
    }`;

  return (
    <div className="fixed inset-0 z-50 flex no-print">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 dark:bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-[#111827] border-r border-[#E5E5E5] dark:border-[#1F2937] shadow-2xl flex flex-col justify-between"
        aria-label="Superadmin navigation drawer"
      >
        {/* Top Brand + Profile */}
        <div>
          <div className="p-4 border-b border-[#E5E5E5] dark:border-[#1F2937] flex items-center justify-between">
            <DestinLogo
              variant="square"
              theme={theme}
              settings={settings}
              className="h-8 w-auto"
            />
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white hover:bg-[#F5F5F5] dark:hover:bg-[#1F2937]"
              aria-label="Close menu drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {user && (
            <div className="p-4 border-b border-[#EEEEEE] dark:border-[#1F2937] bg-[#F8F9FA] dark:bg-[#0F172A]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#111827] dark:bg-white text-white dark:text-[#111827] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#222222] dark:text-white truncate">
                    {user.name}
                  </div>
                  <div className="text-[11px] font-mono text-[#666666] dark:text-[#9CA3AF] truncate">
                    @{user.username} • Superadmin
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            <button
              type="button"
              onClick={() => {
                onNavigate('form');
                onClose();
              }}
              className={navButtonClass(activeView === 'form')}
            >
              <span className="flex items-center gap-2.5">
                <Edit3 className="w-4 h-4" />
                <span>Invoice Form</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onNavigate('preview');
                onClose();
              }}
              className={navButtonClass(activeView === 'preview')}
            >
              <span className="flex items-center gap-2.5">
                <Eye className="w-4 h-4" />
                <span>Invoice Preview</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenSaved();
                onClose();
              }}
              className={navButtonClass(false)}
            >
              <span className="flex items-center gap-2.5">
                <FolderClock className="w-4 h-4" />
                <span>Saved Invoices</span>
              </span>
              {savedCount > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#F8F9FA] dark:bg-[#1F2937] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151]">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenItems();
                onClose();
              }}
              className={navButtonClass(false)}
            >
              <span className="flex items-center gap-2.5">
                <Package className="w-4 h-4" />
                <span>Manage Items</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenUsers();
                onClose();
              }}
              className={navButtonClass(false)}
            >
              <span className="flex items-center gap-2.5">
                <Users className="w-4 h-4" />
                <span>User Management</span>
              </span>
            </button>

            <div className="pt-2 mt-2 border-t border-[#EEEEEE] dark:border-[#1F2937]">
              <button
                type="button"
                onClick={() => {
                  onNavigate('settings');
                  onClose();
                }}
                className={navButtonClass(activeView === 'settings')}
              >
                <span className="flex items-center gap-2.5">
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </span>
              </button>
            </div>
          </nav>
        </div>

        {/* Bottom Controls */}
        <div className="p-3 border-t border-[#E5E5E5] dark:border-[#1F2937] space-y-2.5">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-semibold text-[#666666] dark:text-[#9CA3AF]">Theme</span>
            <div className="inline-flex items-center bg-[#F8F9FA] dark:bg-[#1F2937] p-0.5 rounded-lg border border-[#E5E5E5] dark:border-[#374151]">
              <button
                type="button"
                onClick={() => onChangeTheme?.('light')}
                className={`inline-flex items-center justify-center p-1.5 rounded-md transition-all ${
                  theme === 'light'
                    ? 'bg-white text-[#222222] shadow-sm border border-[#E5E5E5]'
                    : 'text-[#666666] dark:text-[#9CA3AF]'
                }`}
                title="Switch to Light Theme"
                aria-label="Switch to Light Theme"
                aria-pressed={theme === 'light'}
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" />
              </button>
              <button
                type="button"
                onClick={() => onChangeTheme?.('dark')}
                className={`inline-flex items-center justify-center p-1.5 rounded-md transition-all ${
                  theme === 'dark'
                    ? 'bg-[#111827] text-white shadow-sm border border-[#374151]'
                    : 'text-[#666666] dark:text-[#9CA3AF]'
                }`}
                title="Switch to Dark Theme"
                aria-label="Switch to Dark Theme"
                aria-pressed={theme === 'dark'}
              >
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout?.();
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/50 text-[#D94343] text-xs font-bold flex items-center justify-center gap-2 border border-red-200 dark:border-red-900 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </div>
  );
};

export default SuperadminDrawer;
