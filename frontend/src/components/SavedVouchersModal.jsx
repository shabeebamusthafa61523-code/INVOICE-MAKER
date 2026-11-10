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
  Car,
  MapPin,
  Clock,
  ArrowRight,
  RefreshCw,
  FileCheck,
  Phone,
  Navigation
} from 'lucide-react';
import DestinLogo from './DestinLogo';
import { formatCurrency, formatDateDisplay } from '../utils/formatters';
import { extractDriverDetails, extractTripDetails } from '../utils/voucherAdapter';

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
                Saved Trip Invoices & Vouchers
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
              placeholder="Search by Voucher #, Customer, Vehicle, Driver Name or Phone, Route..."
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
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-white">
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
            vouchers.map((voucher) => {
              const driver = extractDriverDetails(voucher);
              const trip = extractTripDetails(voucher);

              return (
                <div
                  key={voucher._id || voucher.voucherNumber}
                  className="bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-xl p-4 transition-all hover:shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
                >
                  {/* Left voucher info */}
                  <div className="space-y-2 flex-1 w-full">
                    
                    {/* Top badges bar */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#F8F9FA] text-[#222222] border border-[#E5E5E5] font-mono font-bold text-xs">
                        {voucher.voucherNumber}
                      </span>
                      <span className="text-xs text-[#666666] flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-[#222222]" />
                        {trip.journeyDate}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded bg-white text-[#222222] border border-[#E5E5E5] font-semibold flex items-center gap-1">
                        <Car className="w-3 h-3 text-[#222222]" />
                        {trip.vehicleNumber}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-[#F8F9FA] text-[#666666] border border-[#E5E5E5] font-medium">
                        {trip.tripType}
                      </span>
                    </div>

                    {/* Customer & Driver row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 pt-1">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                          Customer / Passenger
                        </p>
                        <p className="text-sm font-semibold text-[#222222] break-words">
                          {trip.passengerName}
                          {trip.passengerPhone !== '—' && (
                            <span className="text-xs font-normal text-[#666666] ml-1.5 font-mono">
                              ({trip.passengerPhone})
                            </span>
                          )}
                        </p>
                      </div>

                      {/* Driver details with guaranteed correct name & contact */}
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                          Driver Information
                        </p>
                        <p className="text-sm font-semibold text-[#222222] break-words">
                          {driver.name || '—'}
                          {driver.phone && (
                            <span className="text-xs font-normal text-[#666666] ml-1.5 font-mono inline-flex items-center gap-1">
                              <Phone className="w-3 h-3 text-[#222222]" />
                              {driver.phone}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Journey Route (Full wrapping, no clipping) */}
                    <div className="pt-1 bg-[#F8F9FA] p-2.5 rounded-lg border border-[#E5E5E5] text-xs">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs text-[#222222] flex-1">
                          <MapPin className="w-3.5 h-3.5 text-[#222222] shrink-0" />
                          <span className="font-semibold text-[#222222] break-words">{trip.pickupLocation}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#666666] shrink-0 mx-1" />
                          <Navigation className="w-3 h-3 text-[#222222] shrink-0" />
                          <span className="font-semibold text-[#222222] break-words">{trip.dropLocation}</span>
                        </div>

                        <div className="flex items-center gap-3 text-[11px] text-[#666666] shrink-0 font-medium">
                          <span>
                            KM: <strong className="text-[#222222] font-mono">{trip.totalKM}</strong>
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#222222]" />
                            <span>{trip.duration}</span>
                          </span>
                        </div>
                      </div>

                      {trip.intermediateStops && trip.intermediateStops.length > 0 && (
                        <div className="text-[10px] text-[#666666] mt-1.5 pt-1.5 border-t border-[#E5E5E5] flex items-center gap-1 flex-wrap">
                          <span className="font-semibold uppercase tracking-wider">Via Stops:</span>
                          {trip.intermediateStops.map((st, i) => (
                            <span key={i} className="px-1.5 py-0.5 rounded bg-white border border-[#E5E5E5] text-[#222222]">
                              {st}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Right financial & action buttons */}
                  <div className="flex flex-row lg:flex-col items-end justify-between w-full lg:w-auto border-t lg:border-t-0 pt-3 lg:pt-0 border-[#E5E5E5] gap-3 shrink-0">
                    <div className="text-left lg:text-right">
                      <p className="text-[11px] uppercase tracking-wider text-[#666666] font-semibold">
                        Total: <span className="text-[#222222] font-bold">{formatCurrency(voucher.totalAmount)}</span>
                      </p>
                      <p className="text-xs font-bold text-[#222222]">
                        Balance Due: {formatCurrency(voucher.balance)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      
                      {/* View Action */}
                      <button
                        onClick={() => (onViewVoucher || onSelectVoucher)(voucher, 'preview')}
                        className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] border border-[#E5E5E5] text-xs font-semibold flex items-center gap-1 transition-colors shadow-sm"
                        title="View complete voucher document"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#222222]" />
                        <span>View</span>
                      </button>

                      {/* Edit Action */}
                      <button
                        onClick={() => onSelectVoucher(voucher, 'form')}
                        className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] border border-[#E5E5E5] text-xs font-semibold flex items-center gap-1 transition-colors"
                        title="Edit this voucher in form"
                      >
                        <Edit className="w-3.5 h-3.5 text-[#222222]" />
                        <span>Edit</span>
                      </button>

                      {/* Print Action */}
                      <button
                        onClick={() => onPrintVoucher(voucher)}
                        className="p-1.5 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] transition-colors border border-[#E5E5E5]"
                        title="Print voucher document"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>

                      {/* Download PDF Action */}
                      <button
                        onClick={() => (onDownloadVoucherPDF || onDownloadPDFVoucher)?.(voucher)}
                        className="p-1.5 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] border border-[#E5E5E5] transition-colors"
                        title="Download official PDF"
                      >
                        <Download className="w-3.5 h-3.5 text-[#222222]" />
                      </button>

                      {/* Delete Action */}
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
              );
            })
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
