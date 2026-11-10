import React, { useState } from 'react';
import {
  Search,
  Calendar,
  X,
  Edit,
  Trash2,
  Printer,
  Download,
  Car,
  MapPin,
  Clock,
  ArrowRight,
  RefreshCw,
  FileCheck
} from 'lucide-react';
import DestinLogo from './DestinLogo';
import { formatCurrency, formatDateDisplay } from '../utils/formatters';

const SavedVouchersModal = ({
  isOpen,
  onClose,
  onSelectVoucher,
  onPrintVoucher,
  onDownloadVoucherPDF,
  onDeleteVoucher,
  vouchers = [],
  isLoading = false,
  onRefresh,
  onSearchChange,
  searchTerm = '',
  dateFilter = '',
  onDateChange
}) => {
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 no-print">
      <div className="bg-white border border-[#E5E5E5] rounded-2xl shadow-xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-[#E5E5E5] bg-white text-[#222222] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="shrink-0">
              <DestinLogo variant="square" className="h-7 w-auto" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#222222] tracking-wide">
                Saved Trip Vouchers
              </h3>
              <p className="text-xs text-[#666666]">
                DESTIN PRIVATE LIMITED • Search, view, print, or load vouchers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              className="p-2 text-[#666666] hover:text-[#222222] rounded-lg bg-white hover:bg-[#F5F5F5] border border-[#E5E5E5] transition-colors"
              title="Refresh list"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-[#666666] hover:text-[#222222] rounded-lg bg-white hover:bg-[#F5F5F5] border border-[#E5E5E5] transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="p-4 bg-[#F8F9FA] border-b border-[#E5E5E5] grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Keyword Search */}
          <div className="relative sm:col-span-8">
            <Search className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by Voucher #, Customer Name, Vehicle #, Driver Phone..."
              className="w-full bg-white border border-[#E5E5E5] rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-[#222222] placeholder-[#666666] focus:outline-none focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC] transition-colors"
            />
            {searchTerm && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#666666] hover:text-[#222222]"
              >
                Clear
              </button>
            )}
          </div>

          {/* Date Filter */}
          <div className="relative sm:col-span-4">
            <Calendar className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-full bg-white border border-[#E5E5E5] rounded-xl pl-10 pr-3 py-2 text-xs sm:text-sm text-[#222222] focus:outline-none focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC] transition-colors"
            />
            {dateFilter && (
              <button
                onClick={() => onDateChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#222222] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-white">
          {isLoading ? (
            <div className="py-16 text-center">
              <RefreshCw className="w-8 h-8 text-[#222222] animate-spin mx-auto mb-3" />
              <p className="text-sm font-medium text-[#666666]">Loading saved vouchers...</p>
            </div>
          ) : vouchers.length === 0 ? (
            <div className="py-16 text-center border-2 border-dashed border-[#E5E5E5] rounded-2xl p-6 bg-[#F8F9FA]">
              <FileCheck className="w-12 h-12 text-[#666666]/40 mx-auto mb-3" />
              <h4 className="text-base font-semibold text-[#222222] mb-1">No vouchers found</h4>
              <p className="text-xs text-[#666666] max-w-sm mx-auto">
                {searchTerm || dateFilter
                  ? 'No records match your search filter. Try clearing or broadening search keywords.'
                  : 'No saved vouchers found in database. Create one using the voucher form.'}
              </p>
            </div>
          ) : (
            vouchers.map((voucher) => (
              <div
                key={voucher._id || voucher.voucherNumber}
                className="bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-xl p-4 transition-all hover:shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
              >
                {/* Left info */}
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#F8F9FA] text-[#222222] border border-[#E5E5E5] font-mono font-bold text-xs">
                      {voucher.voucherNumber}
                    </span>
                    <span className="text-xs text-[#666666] flex items-center gap-1 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-[#222222]" />
                      {formatDateDisplay(voucher.date)}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-white text-[#222222] border border-[#E5E5E5] font-semibold flex items-center gap-1">
                      <Car className="w-3 h-3 text-[#222222]" />
                      {voucher.vehicleNumber}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 pt-1">
                    <div>
                      <p className="text-[11px] text-[#666666]">Customer</p>
                      <p className="text-sm font-semibold text-[#222222]">
                        {voucher.customerName}
                        {voucher.customerPhone && (
                          <span className="text-xs font-normal text-[#666666] ml-1.5">
                            ({voucher.customerPhone})
                          </span>
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-[#666666]">Driver</p>
                      <p className="text-sm font-medium text-[#222222]">
                        {voucher.driverName}
                        {voucher.driverPhone && (
                          <span className="text-xs text-[#666666] ml-1.5">
                            ({voucher.driverPhone})
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#666666] pt-1">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#222222] shrink-0" />
                      <span className="font-semibold text-[#222222]">{voucher.startingLocation}</span>
                      <ArrowRight className="w-3 h-3 text-[#666666]" />
                      <span className="font-semibold text-[#222222]">{voucher.destination}</span>
                    </div>
                    <span>•</span>
                    <div>
                      Total KM: <span className="font-bold text-[#222222]">{voucher.totalKM} km</span>
                    </div>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#222222]" />
                      <span>{voucher.totalHours || `${voucher.fromTime} - ${voucher.toTime}`}</span>
                    </div>
                  </div>
                </div>

                {/* Right financial & action buttons */}
                <div className="flex flex-row lg:flex-col items-end justify-between w-full lg:w-auto border-t lg:border-t-0 pt-3 lg:pt-0 border-[#E5E5E5] gap-3">
                  <div className="text-left lg:text-right">
                    <p className="text-[11px] uppercase tracking-wider text-[#666666] font-semibold">
                      Total: <span className="text-[#222222] font-bold">{formatCurrency(voucher.totalAmount)}</span>
                    </p>
                    <p className="text-xs font-bold text-[#222222]">
                      Balance Due: {formatCurrency(voucher.balance)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onSelectVoucher(voucher)}
                      className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] border border-[#E5E5E5] text-xs font-semibold flex items-center gap-1 transition-colors"
                      title="Edit this voucher"
                    >
                      <Edit className="w-3.5 h-3.5 text-[#222222]" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => onPrintVoucher(voucher)}
                      className="p-1.5 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] transition-colors border border-[#E5E5E5]"
                      title="Print voucher"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => (onDownloadVoucherPDF || onDownloadPDFVoucher)?.(voucher)}
                      className="p-1.5 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] border border-[#E5E5E5] transition-colors"
                      title="Download PDF"
                    >
                      <Download className="w-3.5 h-3.5 text-[#222222]" />
                    </button>

                    {deleteConfirmId === voucher._id ? (
                      <div className="flex items-center gap-1 bg-[#F8F9FA] p-1 rounded-lg border border-[#E5E5E5]">
                        <span className="text-[10px] text-[#D94343] font-bold px-1">Confirm?</span>
                        <button
                          onClick={() => {
                            onDeleteVoucher(voucher._id);
                            setDeleteConfirmId(null);
                          }}
                          className="px-1.5 py-0.5 bg-white hover:bg-red-50 text-[#D94343] border border-[#D94343] text-[10px] font-bold rounded"
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-1.5 py-0.5 bg-white hover:bg-[#F5F5F5] text-[#666666] border border-[#E5E5E5] text-[10px] rounded"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(voucher._id)}
                        className="p-1.5 rounded-lg hover:bg-[#F5F5F5] text-[#666666] hover:text-[#D94343] border border-transparent hover:border-[#E5E5E5] transition-colors"
                        title="Delete voucher"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-[#F8F9FA] border-t border-[#E5E5E5] text-xs text-[#666666] flex items-center justify-between">
          <span>Showing {vouchers.length} records</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white border border-[#E5E5E5] hover:bg-[#F5F5F5] text-[#222222] font-semibold text-xs transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default SavedVouchersModal;
