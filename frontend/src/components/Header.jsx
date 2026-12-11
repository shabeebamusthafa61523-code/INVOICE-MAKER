import React, { useState } from 'react';
import {
  PlusCircle,
  FolderClock,
  Eye,
  Edit3,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  Settings
} from 'lucide-react';
import DestinLogo from './DestinLogo';

const Header = ({
  onNewVoucher,
  onOpenSaved,
  savedCount = 0,
  activeView = 'form', // 'form' | 'preview' | 'settings'
  onToggleView,
  theme = 'light',
  onChangeTheme,
  user = null,
  onOpenDrawer,
  onLogout,
  settings = {}
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isSuperadmin = user?.role === 'superadmin';

  const handleMobileNav = (view) => {
    onToggleView(view);
    setMobileMenuOpen(false);
  };

  const handleMobileNew = () => {
    onNewVoucher();
    setMobileMenuOpen(false);
  };

  const handleMobileSaved = () => {
    onOpenSaved();
    setMobileMenuOpen(false);
  };

  const renderThemeToggle = () => (
    <div
      className="inline-flex items-center bg-[#F8F9FA] dark:bg-[#1F2937] p-0.5 rounded-lg border border-[#E5E5E5] dark:border-[#374151]"
      role="group"
      aria-label="Theme switcher"
    >
      <button
        type="button"
        onClick={() => onChangeTheme?.('light')}
        className={`inline-flex items-center justify-center p-1.5 rounded-md transition-all ${
          theme === 'light'
            ? 'bg-white text-[#222222] shadow-sm border border-[#E5E5E5]'
            : 'text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white border border-transparent'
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
            : 'text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white border border-transparent'
        }`}
        title="Switch to Dark Theme"
        aria-label="Switch to Dark Theme"
        aria-pressed={theme === 'dark'}
      >
        <Moon className="w-3.5 h-3.5 text-indigo-400" />
      </button>
    </div>
  );

  return (
    <header className="no-print bg-white dark:bg-[#111827] border-b border-[#E5E5E5] dark:border-[#1F2937] sticky top-0 z-40 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 sm:h-20 flex items-center justify-between gap-2">
        
        {/* LEFT: Superadmin 3-Line Drawer Button + Brand Logo */}
        <div className="flex items-center gap-3 shrink-0">
          {isSuperadmin && (
            <button
              type="button"
              onClick={onOpenDrawer}
              className="p-2 rounded-lg bg-[#F8F9FA] dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-white border border-[#E5E5E5] dark:border-[#374151] transition-colors"
              title="Open Superadmin Menu"
              aria-label="Open Superadmin Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <DestinLogo
            variant="square"
            theme={theme}
            settings={settings}
            className="h-9 sm:h-10 md:h-11 w-auto max-w-[165px] sm:max-w-[200px]"
          />
        </div>

        {/* CENTER: Navigation for Form vs Preview */}
        <nav className="hidden md:flex items-center gap-1 bg-[#F8F9FA] dark:bg-[#1F2937] p-1 rounded-xl border border-[#E5E5E5] dark:border-[#374151]">
          <button
            type="button"
            onClick={() => onToggleView('form')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeView === 'form'
                ? 'bg-white dark:bg-[#111827] text-[#222222] dark:text-white shadow-sm border border-[#E5E5E5] dark:border-[#374151]'
                : 'text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white hover:bg-white/60 dark:hover:bg-[#111827]/50 font-medium'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Invoice Form</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleView('preview')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeView === 'preview'
                ? 'bg-white dark:bg-[#111827] text-[#222222] dark:text-white shadow-sm border border-[#E5E5E5] dark:border-[#374151]'
                : 'text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white hover:bg-white/60 dark:hover:bg-[#111827]/50 font-medium'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>

          {isSuperadmin && activeView === 'settings' && (
            <button
              type="button"
              onClick={() => onToggleView('settings')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-[#111827] text-[#222222] dark:text-white shadow-sm border border-[#E5E5E5] dark:border-[#374151]"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
          )}
        </nav>

        {/* RIGHT: Actions */}
        <div className="hidden lg:flex items-center gap-1.5 shrink-0">
          {renderThemeToggle()}

          <button
            type="button"
            onClick={onOpenSaved}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] text-xs font-semibold border border-[#E5E5E5] dark:border-[#374151] transition-colors"
          >
            <FolderClock className="w-3.5 h-3.5" />
            <span>Saved</span>
            {savedCount > 0 && (
              <span className="px-1.5 py-0.2 bg-[#F8F9FA] dark:bg-[#111827] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151] font-bold text-[10px] rounded-full">
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onNewVoucher}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] text-xs font-semibold border border-[#E5E5E5] dark:border-[#374151] transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>New</span>
          </button>

          {user && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-red-50 dark:hover:bg-red-950/40 text-[#666666] dark:text-[#9CA3AF] hover:text-[#D94343] text-xs font-semibold border border-[#E5E5E5] dark:border-[#374151] transition-colors"
              title={`Signed in as ${user.name} (@${user.username}) — Click to Logout`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Logout</span>
            </button>
          )}
        </div>

        {/* Mobile / Tablet Controls */}
        <div className="flex lg:hidden items-center gap-2">
          {renderThemeToggle()}
          <button
            type="button"
            onClick={handleMobileNew}
            className="hidden sm:inline-flex px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151] text-xs font-bold hover:bg-[#F5F5F5] dark:hover:bg-[#374151]"
          >
            New
          </button>
          {!isSuperadmin && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-white dark:bg-[#1F2937] text-[#222222] dark:text-[#F3F4F6] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] border border-[#E5E5E5] dark:border-[#374151] transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>

      </div>

      {/* Mobile Drawer (Non-Superadmin) */}
      {!isSuperadmin && mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-[#111827] border-b border-[#E5E5E5] dark:border-[#1F2937] px-4 py-3 space-y-2">
          {user && (
            <div className="flex items-center justify-between text-xs pb-2 border-b border-[#EEEEEE] dark:border-[#1F2937]">
              <span className="font-bold text-[#222222] dark:text-white">
                {user.name} <span className="font-mono font-normal text-[#666666] dark:text-[#9CA3AF]">(@{user.username})</span>
              </span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#F8F9FA] dark:bg-[#1F2937] border border-[#E5E5E5] dark:border-[#374151]">
                {user.role}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pb-2 border-b border-[#EEEEEE] dark:border-[#1F2937]">
            <button
              type="button"
              onClick={() => handleMobileNav('form')}
              className={`p-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border ${
                activeView === 'form'
                  ? 'bg-[#F8F9FA] dark:bg-[#1F2937] text-[#222222] dark:text-white border-[#222222] dark:border-[#E5E7EB]'
                  : 'bg-white dark:bg-[#111827] text-[#666666] dark:text-[#9CA3AF] border-[#E5E5E5] dark:border-[#374151]'
              }`}
            >
              <Edit3 className="w-4 h-4" />
              <span>Invoice Form</span>
            </button>

            <button
              type="button"
              onClick={() => handleMobileNav('preview')}
              className={`p-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border ${
                activeView === 'preview'
                  ? 'bg-[#F8F9FA] dark:bg-[#1F2937] text-[#222222] dark:text-white border-[#222222] dark:border-[#E5E7EB]'
                  : 'bg-white dark:bg-[#111827] text-[#666666] dark:text-[#9CA3AF] border-[#E5E5E5] dark:border-[#374151]'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Preview</span>
            </button>
          </div>

          <div className="flex flex-col gap-1.5 pt-1">
            <button
              type="button"
              onClick={handleMobileNew}
              className="sm:hidden w-full text-left px-3 py-2 rounded-lg bg-white dark:bg-[#1F2937] text-[#222222] dark:text-[#F3F4F6] text-xs font-semibold flex items-center gap-2 border border-[#E5E5E5] dark:border-[#374151]"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Invoice</span>
            </button>

            <button
              type="button"
              onClick={handleMobileSaved}
              className="w-full text-left px-3 py-2 rounded-lg bg-white dark:bg-[#1F2937] text-[#222222] dark:text-[#F3F4F6] text-xs font-semibold flex items-center justify-between border border-[#E5E5E5] dark:border-[#374151]"
            >
              <span className="flex items-center gap-2">
                <FolderClock className="w-4 h-4" />
                Saved Invoices
              </span>
              {savedCount > 0 && (
                <span className="px-2 py-0.5 bg-[#F8F9FA] dark:bg-[#111827] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151] font-bold text-[10px] rounded-full">
                  {savedCount}
                </span>
              )}
            </button>

            {user && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout?.();
                }}
                className="w-full text-left px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/30 text-[#D94343] text-xs font-bold flex items-center gap-2 border border-red-200 dark:border-red-900"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
