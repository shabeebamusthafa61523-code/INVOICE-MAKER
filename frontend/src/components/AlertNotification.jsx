import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const AlertNotification = ({ notification, onClose }) => {
  if (!notification || !notification.message) return null;

  const typeConfig = {
    success: {
      bg: 'bg-white text-[#222222] border border-[#E5E5E5] shadow-lg',
      icon: <CheckCircle2 className="w-5 h-5 text-[#222222] flex-shrink-0" />,
      titleColor: 'text-[#222222]'
    },
    error: {
      bg: 'bg-white text-[#222222] border border-[#E5E5E5] shadow-lg',
      icon: <XCircle className="w-5 h-5 text-[#222222] flex-shrink-0" />,
      titleColor: 'text-[#222222]'
    },
    warning: {
      bg: 'bg-white text-[#222222] border border-[#E5E5E5] shadow-lg',
      icon: <AlertTriangle className="w-5 h-5 text-[#222222] flex-shrink-0" />,
      titleColor: 'text-[#222222]'
    },
    info: {
      bg: 'bg-white text-[#222222] border border-[#E5E5E5] shadow-lg',
      icon: <Info className="w-5 h-5 text-[#222222] flex-shrink-0" />,
      titleColor: 'text-[#222222]'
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
          <p className="text-xs text-[#666666] leading-relaxed font-medium">
            {notification.message}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-[#666666] hover:text-[#222222] p-1 rounded-lg hover:bg-[#F5F5F5] transition-colors"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default AlertNotification;
