import React from 'react';
import {
  Car,
  User,
  Phone,
  Calendar,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  Award,
  Hash,
  Building2
} from 'lucide-react';
import DestinLogo from './DestinLogo';
import { formatCurrency, formatDateDisplay } from '../utils/formatters';

const VoucherPreview = ({ formData, previewRef }) => {
  return (
    <div className="w-full flex justify-center py-4 px-2 sm:px-4">
      <div
        ref={previewRef}
        className="voucher-container bg-white w-full max-w-4xl shadow-sm rounded-xl border border-[#E5E5E5] overflow-hidden text-[#222222] print:shadow-none print:border print:border-[#E5E5E5] print:rounded-none"
      >
        {/* ============================================================== */}
        {/* HEADER: Official Logo, Legal Company Name & Registered Address */}
        {/* ============================================================== */}
        <div className="bg-white text-[#222222] p-5 sm:p-6 border-b border-[#E5E5E5] print-exact">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            
            {/* Authentic Brand Asset & Legal Details */}
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="shrink-0">
                <DestinLogo variant="square" className="h-10 sm:h-12 w-auto" />
              </div>
              <div>
                <div className="text-xs font-black tracking-widest text-[#222222] uppercase">
                  DESTIN PRIVATE LIMITED
                </div>
                <div className="text-[11px] font-bold text-[#666666] tracking-wider uppercase mt-0.5">
                  DESTIN CABS • PREMIUM CORPORATE MOBILITY
                </div>
                <p className="text-[10px] text-[#666666] leading-tight mt-1 max-w-md">
                  Suite No.1067, 2nd, Kc Arcade, 24/1701, near TV Centre, P.O, CSEZ, Kakkanad, Kochi, Keralam 682037
                </p>
              </div>
            </div>

            {/* Document Title & Contact */}
            <div className="text-left sm:text-right flex flex-col sm:items-end shrink-0">
              <div className="inline-block bg-[#F8F9FA] text-[#222222] border border-[#E5E5E5] px-3.5 py-1 rounded font-black text-sm sm:text-base tracking-wider uppercase shadow-sm">
                TRIP VOUCHER
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-[#222222] font-bold">
                <Phone className="w-3.5 h-3.5 text-[#222222]" />
                <span>+91 95268 86600</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] text-[#666666] font-semibold tracking-wider mt-0.5">
                <span>SAFE</span>
                <span>•</span>
                <span>COMFORTABLE</span>
                <span>•</span>
                <span>ON TIME</span>
              </div>
            </div>

          </div>
        </div>

        {/* ============================================================== */}
        {/* METADATA STRIP: Voucher No, Date, Vehicle, Driver             */}
        {/* ============================================================== */}
        <div className="bg-[#F8F9FA] border-b border-[#E5E5E5] p-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            
            {/* Voucher Number */}
            <div className="bg-white p-2.5 rounded-lg border border-[#E5E5E5]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block">
                Voucher Number
              </span>
              <span className="text-sm font-mono font-bold text-[#222222] block mt-0.5">
                {formData.voucherNumber || '—'}
              </span>
            </div>

            {/* Date */}
            <div className="bg-white p-2.5 rounded-lg border border-[#E5E5E5]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block">
                Trip Date
              </span>
              <span className="text-sm font-medium text-[#222222] block mt-0.5">
                {formatDateDisplay(formData.date) || '—'}
              </span>
            </div>

            {/* Vehicle Number */}
            <div className="bg-white p-2.5 rounded-lg border border-[#E5E5E5]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block">
                Vehicle Number
              </span>
              <span className="text-sm font-mono font-bold uppercase text-[#222222] block mt-0.5">
                {formData.vehicleNumber || '—'}
              </span>
            </div>

            {/* Driver Name & Phone */}
            <div className="bg-white p-2.5 rounded-lg border border-[#E5E5E5]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block">
                Driver Name & Contact
              </span>
              <span className="text-sm font-semibold text-[#222222] block mt-0.5 truncate">
                {formData.driverName || '—'}
              </span>
              {formData.driverPhone && (
                <span className="text-[11px] font-mono text-[#666666] block">
                  {formData.driverPhone}
                </span>
              )}
            </div>

          </div>
        </div>

        {/* ============================================================== */}
        {/* TWO-COLUMN DETAILS: Customer & Route                          */}
        {/* ============================================================== */}
        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-[#E5E5E5] bg-white">
          
          {/* Customer Details */}
          <div className="border border-[#E5E5E5] rounded-xl p-4 bg-white flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#EEEEEE]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222]">
                  Customer Details
                </h3>
                <span className="text-[10px] text-[#666666] font-medium">Passenger Information</span>
              </div>

              <div className="space-y-2.5">
                <div>
                  <span className="text-[10px] font-semibold uppercase text-[#666666] block">Passenger Name</span>
                  <p className="text-sm font-bold text-[#222222]">{formData.customerName || '—'}</p>
                </div>

                <div>
                  <span className="text-[10px] font-semibold uppercase text-[#666666] block">Contact Number</span>
                  <p className="text-xs font-mono font-medium text-[#222222]">{formData.customerPhone || '—'}</p>
                </div>

                <div>
                  <span className="text-[10px] font-semibold uppercase text-[#666666] block">Billing / Destination Address</span>
                  <p className="text-xs text-[#222222] whitespace-pre-wrap leading-relaxed break-words">
                    {formData.customerAddress || 'Direct Passenger Dispatch'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Trip Details & Route */}
          <div className="border border-[#E5E5E5] rounded-xl p-4 bg-white flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#EEEEEE]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222]">
                  Trip Details & Route
                </h3>
                <span className="text-[10px] text-[#666666] font-medium">Travel Log</span>
              </div>

              {/* Origin to Destination */}
              <div className="bg-[#F8F9FA] p-3 rounded-lg border border-[#E5E5E5] mb-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#222222]">
                  <MapPin className="w-3.5 h-3.5 text-[#222222] shrink-0" />
                  <span className="truncate">{formData.startingLocation || 'Origin'}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#666666] shrink-0" />
                  <span className="truncate">{formData.destination || 'Destination'}</span>
                </div>
              </div>

              {/* Kilometer Breakdown */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white p-2 rounded-lg border border-[#E5E5E5]">
                  <span className="text-[10px] font-bold text-[#666666] uppercase block">Start KM</span>
                  <span className="text-xs font-mono font-bold text-[#222222] block mt-0.5">
                    {formData.startingKM !== '' && formData.startingKM !== undefined ? formData.startingKM : '—'}
                  </span>
                </div>

                <div className="bg-white p-2 rounded-lg border border-[#E5E5E5]">
                  <span className="text-[10px] font-bold text-[#666666] uppercase block">Closing KM</span>
                  <span className="text-xs font-mono font-bold text-[#222222] block mt-0.5">
                    {formData.closingKM !== '' && formData.closingKM !== undefined ? formData.closingKM : '—'}
                  </span>
                </div>

                <div className="bg-[#F8F9FA] text-[#222222] p-2 rounded-lg border border-[#E5E5E5] print-exact">
                  <span className="text-[10px] font-bold text-[#666666] uppercase block">Total KM</span>
                  <span className="text-xs font-mono font-black text-[#222222] block mt-0.5">
                    {formData.totalKM || 0} km
                  </span>
                </div>
              </div>

              {/* Engagement Time */}
              <div className="mt-3 pt-2 border-t border-[#EEEEEE] flex items-center justify-between text-xs">
                <span className="text-[#666666] text-[11px] font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#222222]" />
                  Duration: {formData.fromTime || '00:00'} to {formData.toTime || '00:00'}
                </span>
                <span className="font-bold text-[#222222] bg-[#F8F9FA] px-2 py-0.5 rounded border border-[#E5E5E5]">
                  {formData.totalHours || '0 hr'}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* ============================================================== */}
        {/* CHARGES & FINANCIAL SUMMARY                                    */}
        {/* ============================================================== */}
        <div className="p-5 sm:p-6 border-b border-[#E5E5E5] bg-white">
          <div className="border border-[#E5E5E5] rounded-xl overflow-hidden bg-white">
            <div className="bg-[#F8F9FA] px-4 py-2.5 border-b border-[#E5E5E5] flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#222222]">
                Itemized Charges & Fare Summary
              </span>
              <span className="text-[10px] text-[#666666] font-semibold">All amounts in INR (₹)</span>
            </div>

            <div className="divide-y divide-[#EEEEEE] text-xs">
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-[#666666]">Base Taxi / Hiring Charges</span>
                <span className="font-mono font-semibold text-[#222222]">
                  {formatCurrency(formData.taxiCharges || 0)}
                </span>
              </div>

              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-[#666666]">Toll Gate & Parking Charges</span>
                <span className="font-mono font-medium text-[#222222]">
                  {formatCurrency(formData.tollParking || 0)}
                </span>
              </div>

              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-[#666666]">Driver Night Bata / Allowance</span>
                <span className="font-mono font-medium text-[#222222]">
                  {formatCurrency(formData.nightBata || 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Clean Corporate Total Box */}
          <div className="mt-4 bg-[#F8F9FA] text-[#222222] rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center border border-[#E5E5E5] print-exact">
            <div className="text-center sm:text-left">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#666666] block">
                Total Amount
              </span>
              <span className="text-xl sm:text-2xl font-mono font-black text-[#222222] block mt-0.5">
                {formatCurrency(formData.totalAmount || 0)}
              </span>
            </div>

            <div className="text-center sm:text-left sm:border-l sm:border-[#E5E5E5] sm:pl-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#666666] block">
                Advance Paid
              </span>
              <span className="text-lg sm:text-xl font-mono font-bold text-[#222222] block mt-0.5">
                {formatCurrency(formData.advance || 0)}
              </span>
            </div>

            <div className="bg-white text-[#222222] p-3 rounded-lg border-2 border-[#222222] text-center sm:text-right shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-widest block text-[#222222]">
                Net Balance Due
              </span>
              <span className="text-2xl sm:text-3xl font-mono font-black tracking-tight block mt-0.5 text-[#222222]">
                {formatCurrency(formData.balance !== undefined ? formData.balance : formData.totalAmount || 0)}
              </span>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* SIGNATURES SECTION                                             */}
        {/* ============================================================== */}
        <div className="p-5 sm:p-6 bg-white border-b border-[#E5E5E5]">
          <div className="grid grid-cols-2 gap-6">
            
            {/* Guest Signature */}
            <div className="bg-white border border-[#E5E5E5] rounded-xl p-3 text-center">
              <div className="h-20 flex items-center justify-center">
                {formData.guestSignature && formData.guestSignature.length > 50 && formData.guestSignature.startsWith('data:image/') ? (
                  <img
                    src={formData.guestSignature}
                    alt="Guest Signature"
                    className="max-h-full max-w-full object-contain mx-auto"
                  />
                ) : (
                  <div className="text-[11px] text-[#666666] italic">Authorized Guest Signature</div>
                )}
              </div>
              <div className="border-t border-[#EEEEEE] pt-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#222222] block">
                  Guest Signature
                </span>
              </div>
            </div>

            {/* Driver Signature */}
            <div className="bg-white border border-[#E5E5E5] rounded-xl p-3 text-center">
              <div className="h-20 flex items-center justify-center">
                {formData.driverSignature && formData.driverSignature.length > 50 && formData.driverSignature.startsWith('data:image/') ? (
                  <img
                    src={formData.driverSignature}
                    alt="Driver Signature"
                    className="max-h-full max-w-full object-contain mx-auto"
                  />
                ) : (
                  <div className="text-[11px] text-[#666666] italic">Driver Signature</div>
                )}
              </div>
              <div className="border-t border-[#EEEEEE] pt-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#222222] block">
                  Driver Signature
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* ============================================================== */}
        {/* CORPORATE FOOTER WITH OFFICIAL REGISTERED ADDRESS              */}
        {/* ============================================================== */}
        <div className="bg-white text-[#666666] px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between text-left gap-3 print-exact">
          <div className="space-y-0.5">
            <div className="text-[11px] font-bold text-[#222222] tracking-wide">
              DESTIN CABS • A Division of DESTIN PRIVATE LIMITED
            </div>
            <p className="text-[9px] text-[#666666] leading-relaxed max-w-xl">
              Registered Office: Suite No.1067, 2nd, Kc Arcade, 24/1701, near TV Centre, P.O, CSEZ, Kakkanad, Kochi, Keralam 682037
            </p>
            <div className="text-[9px] text-[#222222] font-semibold">
              Direct Contact: +91 95268 86600 • Safe, Comfortable & On-Time Transportation
            </div>
          </div>
          <div className="text-[10px] font-bold text-[#222222] tracking-wider uppercase shrink-0">
            OFFICIAL RECEIPT
          </div>
        </div>

      </div>
    </div>
  );
};

export default VoucherPreview;
