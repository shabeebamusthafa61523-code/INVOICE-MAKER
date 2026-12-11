import React from 'react';
import sunxLogo from '../assets/sunx-logo.png';
import sunxLogoDark from '../assets/sunx-logo-dark.png';

/**
 * Brand Logo Component
 * Renders custom uploaded logos from Settings if present, falling back to default SUN X light/dark logos.
 */
const DestinLogo = ({
  variant = 'dark',
  theme = 'light',
  settings = null,
  className = 'h-8 w-auto',
  style,
  showCompany = false
}) => {
  const isDark = theme === 'dark';
  const customLogo = isDark
    ? settings?.darkLogoDataUrl || settings?.logoDataUrl
    : settings?.logoDataUrl;
  const fallback = isDark ? '/sunx-logo-dark.png' : '/sunx-logo.png';
  const defaultSrc = isDark ? sunxLogoDark : sunxLogo;
  const src = customLogo || defaultSrc;

  return (
    <div className={variant === 'square' ? 'inline-flex flex-col items-center' : 'inline-flex flex-col'}>
      <img
        src={src}
        alt={settings?.companyName || 'SUN X ENERGY SOLUTIONS'}
        className={`${className} object-contain block`}
        style={style}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = fallback;
        }}
      />
      {showCompany && (
        <span className="text-[10px] font-bold tracking-widest text-[#666666] dark:text-[#9CA3AF] uppercase mt-1">
          {settings?.companyName || 'SUN X ENERGY SOLUTIONS'}
        </span>
      )}
    </div>
  );
};

export default DestinLogo;
