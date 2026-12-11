import React, { useState } from 'react';
import {
  Search,
  Calendar,
  X,
  Eye,
  Edit,
  Trash2,
  Printer,
  Download,
  RefreshCw,
  FileCheck,
  Phone,
  Package
} from 'lucide-react';
import DestinLogo from './DestinLogo';
import { formatCurrency } from '../utils/formatters';
import { extractInvoiceSummary } from '../utils/voucherAdapter';

const SavedVouchersModal = ({
  isOpen,
  onClose,
  onSelectVoucher,
  onViewVoucher,
  onPrintVoucher,
  onDownloadVoucherPDF,
  onDeleteVoucher,
  vouchers = [],
  isLoading = false,
  onRefresh,
  onSearchChange,
  searchTerm = '',
  dateFilter = '',
  onDateChange,
  theme = 'light',
  settings = {}
}) => {
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 no-print">
      <div className="bg-white dark:bg-[#111827] border border-[#E5E5E5] dark:border-[#1F2937] rounded-2xl shadow-xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-[#E5E5E5] dark:border-[#1F2937] bg-white dark:bg-[#111827] text-[#222222] dark:text-[#F3F4F6] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="shrink-0">
              <DestinLogo variant="square" theme={theme} settings={settings} className="h-7 w-auto" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#222222] dark:text-white tracking-wide">
                Saved Invoices
              </h3>
              <p className="text-xs text-[#666666] dark:text-[#9CA3AF]">
                {settings?.companyName || 'SUN X ENERGY SOLUTIONS'} • Search, view, print, or edit invoices
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              className="p-2 text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] border border-[#E5E5E5] dark:border-[#374151] transition-colors"
              title="Refresh list"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] border border-[#E5E5E5] dark:border-[#374151] transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="p-4 bg-[#F8F9FA] dark:bg-[#0F172A] border-b border-[#E5E5E5] dark:border-[#1F2937] grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="relative sm:col-span-8">
            <Search className="w-4 h-4 text-[#666666] dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by Invoice #, Customer Name, Phone, or Item Description..."
              className="w-full bg-white dark:bg-[#1F2937] border border-[#E5E5E5] dark:border-[#374151] rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-[#222222] dark:text-[#F3F4F6] placeholder-[#666666] dark:placeholder-[#9CA3AF] focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF] focus:ring-1 focus:ring-[#222222] dark:focus:ring-[#9CA3AF] hover:border-[#CCCCCC] dark:hover:border-[#4B5563] transition-colors"
            />
            {searchTerm && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          <div className="relative sm:col-span-4">
            <Calendar className="w-4 h-4 text-[#666666] dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-full bg-white dark:bg-[#1F2937] border border-[#E5E5E5] dark:border-[#374151] rounded-xl pl-10 pr-3 py-2 text-xs sm:text-sm text-[#222222] dark:text-[#F3F4F6] focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF] focus:ring-1 focus:ring-[#222222] dark:focus:ring-[#9CA3AF] hover:border-[#CCCCCC] dark:hover:border-[#4B5563] transition-colors"
            />
            {dateFilter && (
              <button
                onClick={() => onDateChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#222222] dark:text-white hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Content List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-white dark:bg-[#111827]">
          {isLoading ? (
            <div className="py-16 text-center">
              <RefreshCw className="w-8 h-8 text-[#222222] dark:text-[#F3F4F6] animate-spin mx-auto mb-3" />
              <p className="text-sm font-medium text-[#666666] dark:text-[#9CA3AF]">Loading saved invoices...</p>
            </div>
          ) : vouchers.length === 0 ? (
            <div className="py-16 text-center border-2 border-dashed border-[#E5E5E5] dark:border-[#374151] rounded-2xl p-6 bg-[#F8F9FA] dark:bg-[#0F172A]">
              <FileCheck className="w-12 h-12 text-[#666666]/40 dark:text-[#9CA3AF]/40 mx-auto mb-3" />
              <h4 className="text-base font-semibold text-[#222222] dark:text-white mb-1">No invoices found</h4>
              <p className="text-xs text-[#666666] dark:text-[#9CA3AF] max-w-sm mx-auto">
                {searchTerm || dateFilter
                  ? 'No invoices match your search filter. Try clearing or broadening search keywords.'
                  : 'No saved invoices found in database. Create one using the invoice form.'}
              </p>
            </div>
          ) : (
            vouchers.map((invoice) => {
              const summary = extractInvoiceSummary(invoice);

              return (
                <div
                  key={invoice._id || summary.invoiceNumber}
                  className="bg-white dark:bg-[#0F172A] border border-[#E5E5E5] dark:border-[#1F2937] hover:border-[#222222] dark:hover:border-[#6B7280] rounded-xl p-4 transition-all hover:shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#F8F9FA] dark:bg-[#1F2937] text-[#222222] dark:text-white border border-[#E5E5E5] dark:border-[#374151] font-mono font-bold text-xs">
                        {summary.invoiceNumber}
                      </span>
                      <span className="text-xs text-[#666666] dark:text-[#9CA3AF] flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-[#222222] dark:text-[#D1D5DB]" />
                        {summary.invoiceDate}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-[#F8F9FA] dark:bg-[#1F2937] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151] font-semibold">
                        {summary.paymentStatus} • {summary.paymentMode}
                      </span>
                    </div>

                    {summary.hasCustomerDetails && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        {summary.customerName && (
                          <p className="text-sm font-semibold text-[#222222] dark:text-white break-words">
                            {summary.customerName}
                          </p>
                        )}
                        {summary.customerPhone && (
                          <span className="text-xs text-[#666666] dark:text-[#9CA3AF] font-mono inline-flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {summary.customerPhone}
                          </span>
                        )}
                        {summary.customerGstin && (
                          <span className="text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#F8F9FA] dark:bg-[#1F2937] text-[#374151] dark:text-[#D1D5DB] border border-[#E5E5E5] dark:border-[#374151]">
                            GST NO: {summary.customerGstin}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="bg-[#F8F9FA] dark:bg-[#1F2937] p-2.5 rounded-lg border border-[#E5E5E5] dark:border-[#374151] text-xs flex items-center gap-2 text-[#222222] dark:text-[#F3F4F6]">
                      <Package className="w-3.5 h-3.5 shrink-0 text-[#666666] dark:text-[#9CA3AF]" />
                      <span className="font-semibold shrink-0">
                        {summary.itemCount} item{summary.itemCount === 1 ? '' : 's'}:
                      </span>
                      <span className="text-[#666666] dark:text-[#D1D5DB] truncate">
                        {summary.itemsSummary}
                      </span>
                    </div>
                  </div>

                  {/* Right Totals & Actions */}
                  <div className="flex flex-row lg:flex-col items-end justify-between w-full lg:w-auto border-t lg:border-t-0 pt-3 lg:pt-0 border-[#E5E5E5] dark:border-[#1F2937] gap-3 shrink-0">
                    <div className="text-left lg:text-right">
                      <p className="text-[11px] uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] font-semibold">
                        Total: <span className="text-[#222222] dark:text-white font-bold">{formatCurrency(invoice.totalAmount, settings)}</span>
                      </p>
                      <p className="text-xs font-bold text-[#222222] dark:text-white">
                        Balance Due: {formatCurrency(invoice.balance, settings)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        onClick={() => (onViewVoucher || onSelectVoucher)(invoice, 'preview')}
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151] text-xs font-semibold flex items-center gap-1 transition-colors shadow-sm"
                        title="View invoice document"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>

                      <button
                        onClick={() => onSelectVoucher(invoice, 'form')}
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151] text-xs font-semibold flex items-center gap-1 transition-colors"
                        title="Edit invoice"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={() => onPrintVoucher(invoice)}
                        className="p-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] transition-colors border border-[#E5E5E5] dark:border-[#374151]"
                        title="Print invoice"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => (onDownloadVoucherPDF || onDownloadPDF)?.(invoice)}
                        className="p-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151] transition-colors"
                        title="Download PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>

                      {deleteConfirmId === invoice._id ? (
                        <div className="flex items-center gap-1 bg-[#F8F9FA] dark:bg-[#1F2937] p-1 rounded-lg border border-[#E5E5E5] dark:border-[#374151]">
                          <span className="text-[10px] text-[#D94343] font-bold px-1">Confirm?</span>
                          <button
                            onClick={() => {
                              onDeleteVoucher(invoice._id);
                              setDeleteConfirmId(null);
                            }}
                            className="px-1.5 py-0.5 bg-white dark:bg-[#111827] hover:bg-red-50 dark:hover:bg-red-950/40 text-[#D94343] border border-[#D94343] text-[10px] font-bold rounded"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-1.5 py-0.5 bg-white dark:bg-[#111827] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#666666] dark:text-[#9CA3AF] border border-[#E5E5E5] dark:border-[#374151] text-[10px] rounded"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(invoice._id)}
                          className="p-1.5 rounded-lg hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#666666] dark:text-[#9CA3AF] hover:text-[#D94343] border border-transparent hover:border-[#E5E5E5] dark:hover:border-[#374151] transition-colors"
                          title="Delete invoice"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-[#F8F9FA] dark:bg-[#0F172A] border-t border-[#E5E5E5] dark:border-[#1F2937] text-xs text-[#666666] dark:text-[#9CA3AF] flex items-center justify-between">
          <span>Showing {vouchers.length} record{vouchers.length === 1 ? '' : 's'}</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] border border-[#E5E5E5] dark:border-[#374151] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] font-semibold text-xs transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default SavedVouchersModal;
