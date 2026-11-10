import React, { useState } from 'react';
import {
  PlusCircle,
  FolderClock,
  Printer,
  Download,
  Loader2,
  Eye,
  Edit3,
  Menu,
  X
} from 'lucide-react';
import destinLogo from '../assets/destin-cabs-logo-light.svg';

const Header = ({
  onNewVoucher,
  onOpenSaved,
  savedCount = 0,
  onPrint,
  onDownloadPDF,
  activeView = 'form', // 'form' | 'preview'
  onToggleView,
  isEditing = false,
  voucherNumber = '',
  isGeneratingPDF = false
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  return (
    <header className="no-print bg-white border-b border-[#E5E5E5] sticky top-0 z-40 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 sm:h-20 flex items-center justify-between">
        
        {/* ============================================================== */}
        {/* LEFT: Prominent Official DESTIN CABS Vector Logo               */}
        {/* ============================================================== */}
        <div className="flex items-center shrink-0">
          <img
            src={destinLogo}
            alt="DESTIN CABS"
            className="h-9 sm:h-11 md:h-12 w-auto max-w-[210px] sm:max-w-[250px] md:max-w-[280px] object-contain block"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/destin-cabs-logo-light.svg';
            }}
          />
        </div>

        {/* ============================================================== */}
        {/* CENTER: Navigation for Form vs Preview                         */}
        {/* ============================================================== */}
        <nav className="hidden md:flex items-center gap-1.5 bg-[#F8F9FA] p-1 rounded-xl border border-[#E5E5E5]">
          <button
            type="button"
            onClick={() => onToggleView('form')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeView === 'form'
                ? 'bg-white text-[#222222] shadow-sm border border-[#E5E5E5]'
                : 'text-[#666666] hover:text-[#222222] hover:bg-white/60 font-medium'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5 text-[#222222]" />
            <span>Trip Voucher Form</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleView('preview')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeView === 'preview'
                ? 'bg-white text-[#222222] shadow-sm border border-[#E5E5E5]'
                : 'text-[#666666] hover:text-[#222222] hover:bg-white/60 font-medium'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-[#222222]" />
            <span>Voucher Preview</span>
          </button>
        </nav>

        {/* ============================================================== */}
        {/* RIGHT: Actions (Saved, New, Print, PDF)                        */}
        {/* ============================================================== */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {/* Saved Vouchers */}
          <button
            type="button"
            onClick={onOpenSaved}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] text-xs font-semibold border border-[#E5E5E5] transition-colors"
          >
            <FolderClock className="w-3.5 h-3.5 text-[#222222]" />
            <span>Saved Vouchers</span>
            {savedCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-[#F8F9FA] text-[#222222] border border-[#E5E5E5] font-bold text-[10px] rounded-full">
                {savedCount}
              </span>
            )}
          </button>

          {/* New Voucher */}
          <button
            type="button"
            onClick={onNewVoucher}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] text-xs font-semibold border border-[#E5E5E5] transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[#222222]" />
            <span>New Voucher</span>
          </button>

          {/* Quick Print */}
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] text-xs font-semibold border border-[#E5E5E5] transition-colors"
            title="Print Voucher (Ctrl+P)"
          >
            <Printer className="w-3.5 h-3.5 text-[#222222]" />
            <span>Print</span>
          </button>

          {/* Download PDF - White Button with Dark Accent Border */}
          <button
            type="button"
            onClick={onDownloadPDF}
            disabled={isGeneratingPDF}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] text-xs font-black border-2 border-[#222222] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Export official A4 PDF"
          >
            {isGeneratingPDF ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#222222]" />
            ) : (
              <Download className="w-3.5 h-3.5 text-[#222222]" />
            )}
            <span>{isGeneratingPDF ? 'Generating...' : 'PDF'}</span>
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={onNewVoucher}
            className="px-2.5 py-1.5 rounded-lg bg-white text-[#222222] border border-[#E5E5E5] text-xs font-bold hover:bg-[#F5F5F5]"
          >
            New
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-white text-[#222222] hover:bg-[#F5F5F5] border border-[#E5E5E5] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-[#222222]" /> : <Menu className="w-5 h-5 text-[#222222]" />}
          </button>
        </div>

      </div>

      {/* ============================================================== */}
      {/* MOBILE EXPANDED MENU DRAWER                                    */}
      {/* ============================================================== */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#E5E5E5] px-4 py-3 space-y-2 animate-in slide-in-from-top-2 duration-150">
          <div className="grid grid-cols-2 gap-2 pb-2 border-b border-[#EEEEEE]">
            <button
              type="button"
              onClick={() => handleMobileNav('form')}
              className={`p-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border ${
                activeView === 'form'
                  ? 'bg-[#F8F9FA] text-[#222222] border-[#222222]'
                  : 'bg-white text-[#666666] border-[#E5E5E5] hover:bg-[#F5F5F5]'
              }`}
            >
              <Edit3 className="w-4 h-4 text-[#222222]" />
              <span>Form Editor</span>
            </button>

            <button
              type="button"
              onClick={() => handleMobileNav('preview')}
              className={`p-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border ${
                activeView === 'preview'
                  ? 'bg-[#F8F9FA] text-[#222222] border-[#222222]'
                  : 'bg-white text-[#666666] border-[#E5E5E5] hover:bg-[#F5F5F5]'
              }`}
            >
              <Eye className="w-4 h-4 text-[#222222]" />
              <span>Preview</span>
            </button>
          </div>

          <div className="flex flex-col gap-1.5 pt-1">
            <button
              type="button"
              onClick={handleMobileSaved}
              className="w-full text-left px-3 py-2 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] text-xs font-semibold flex items-center justify-between border border-[#E5E5E5]"
            >
              <span className="flex items-center gap-2">
                <FolderClock className="w-4 h-4 text-[#222222]" />
                Saved Vouchers
              </span>
              {savedCount > 0 && (
                <span className="px-2 py-0.5 bg-[#F8F9FA] text-[#222222] border border-[#E5E5E5] font-bold text-[10px] rounded-full">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onPrint();
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] text-xs font-semibold flex items-center gap-2 border border-[#E5E5E5]"
            >
              <Printer className="w-4 h-4 text-[#222222]" />
              <span>Print Voucher</span>
            </button>

            <button
              type="button"
              disabled={isGeneratingPDF}
              onClick={() => {
                onDownloadPDF();
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] text-xs font-bold flex items-center gap-2 border-2 border-[#222222] disabled:opacity-50"
            >
              {isGeneratingPDF ? (
                <Loader2 className="w-4 h-4 text-[#222222] animate-spin" />
              ) : (
                <Download className="w-4 h-4 text-[#222222]" />
              )}
              <span>{isGeneratingPDF ? 'Generating PDF...' : 'Download PDF'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
