import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const AlertNotification = ({ notification, onClose }) => {
  if (!notification || !notification.message) return null;

  const baseCard =
    'bg-white dark:bg-[#111827] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151] shadow-lg';

  const typeConfig = {
    success: {
      bg: baseCard,
      icon: <CheckCircle2 className="w-5 h-5 text-[#168653] dark:text-emerald-400 flex-shrink-0" />,
      titleColor: 'text-[#222222] dark:text-white'
    },
    error: {
      bg: baseCard,
      icon: <XCircle className="w-5 h-5 text-[#D94343] dark:text-rose-400 flex-shrink-0" />,
      titleColor: 'text-[#222222] dark:text-white'
    },
    warning: {
      bg: baseCard,
      icon: <AlertTriangle className="w-5 h-5 text-[#D99519] dark:text-amber-400 flex-shrink-0" />,
      titleColor: 'text-[#222222] dark:text-white'
    },
    info: {
      bg: baseCard,
      icon: <Info className="w-5 h-5 text-[#222222] dark:text-sky-400 flex-shrink-0" />,
      titleColor: 'text-[#222222] dark:text-white'
    }
  };

  const current = typeConfig[notification.type || 'info'] || typeConfig.info;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-in slide-in-from-bottom-5 fade-in duration-200 no-print">
      <div className={`flex items-start gap-3 p-4 rounded-xl ${current.bg}`}>
        <div className="mt-0.5">{current.icon}</div>
        <div className="flex-1">
          {notification.title && (
            <h4 className={`font-bold text-sm tracking-wide mb-0.5 ${current.titleColor}`}>
              {notification.title}
            </h4>
          )}
          <p className="text-xs text-[#666666] dark:text-[#9CA3AF] leading-relaxed font-medium">
            {notification.message}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white p-1 rounded-lg hover:bg-[#F5F5F5] dark:hover:bg-[#1F2937] transition-colors"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default AlertNotification;
