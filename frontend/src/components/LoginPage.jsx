import React, { useState } from 'react';
import { Eye, EyeOff, Lock, User, Loader2, Sun, Moon, AlertCircle } from 'lucide-react';
import DestinLogo from './DestinLogo';

const LoginPage = ({ onLoginSuccess, theme = 'light', onChangeTheme, notice = '', branding = {} }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(notice || '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await onLoginSuccess(username.trim(), password);
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0B0F17] text-[#222222] dark:text-[#F3F4F6] flex flex-col justify-between p-4 sm:p-6 transition-colors duration-200">
      {/* Top Bar with Theme Switcher */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-end">
        <div
          className="inline-flex items-center bg-white dark:bg-[#1F2937] p-0.5 rounded-lg border border-[#E5E5E5] dark:border-[#374151] shadow-sm"
          role="group"
          aria-label="Theme switcher"
        >
          <button
            type="button"
            onClick={() => onChangeTheme?.('light')}
            className={`inline-flex items-center justify-center p-1.5 rounded-md transition-all ${
              theme === 'light'
                ? 'bg-[#F8F9FA] text-[#222222] border border-[#E5E5E5]'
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
                ? 'bg-[#111827] text-white border border-[#374151]'
                : 'text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white border border-transparent'
            }`}
            title="Switch to Dark Theme"
            aria-label="Switch to Dark Theme"
            aria-pressed={theme === 'dark'}
          >
            <Moon className="w-3.5 h-3.5 text-indigo-400" />
          </button>
        </div>
      </div>

      {/* Centered Login Card */}
      <div className="w-full max-w-md mx-auto my-auto py-8">
        <div className="bg-white dark:bg-[#111827] border border-[#E5E5E5] dark:border-[#1F2937] rounded-2xl shadow-sm dark:shadow-2xl overflow-hidden">
          <div className="h-1.5 w-full bg-[#111827] dark:bg-[#E5E7EB]" />

          <div className="p-7 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <DestinLogo
                variant="square"
                theme={theme}
                settings={branding}
                className="h-12 w-auto mx-auto"
              />
              <h1 className="text-lg font-black tracking-tight text-[#222222] dark:text-white pt-1">
                Invoice Maker Sign In
              </h1>
              <p className="text-xs text-[#666666] dark:text-[#9CA3AF]">
                {branding?.companyName || 'SUN X ENERGY SOLUTIONS'}
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-start gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#666666] dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    autoComplete="username"
                    autoFocus
                    className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white placeholder-[#999999] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF] focus:ring-1 focus:ring-[#222222] dark:focus:ring-[#9CA3AF]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#666666] dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white placeholder-[#999999] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF] focus:ring-1 focus:ring-[#222222] dark:focus:ring-[#9CA3AF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl bg-[#111827] dark:bg-white hover:bg-[#1F2937] dark:hover:bg-[#E5E7EB] text-white dark:text-[#111827] text-sm font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-[11px] text-[#666666] dark:text-[#9CA3AF]">
        {[branding?.companyName || 'SUN X ENERGY SOLUTIONS', branding?.addressLine1 || 'CHANGARAMKULAM, NANNAMMUKKU', branding?.addressLine2 || 'P.O MALAPPURAM, KERALA-679575', branding?.phone ? `MOB: ${branding.phone}` : 'MOB: 9846458514'].filter(Boolean).join(' • ')}
      </div>
    </div>
  );
};

export default LoginPage;
