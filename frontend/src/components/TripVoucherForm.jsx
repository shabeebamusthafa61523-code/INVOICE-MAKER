import React from 'react';
import {
  Car,
  User,
  Phone,
  Calendar,
  MapPin,
  Clock,
  Save,
  Printer,
  Download,
  Loader2,
  RotateCcw,
  Navigation,
  FileText,
  Eye,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import SignaturePad from './SignaturePad';
import { formatCurrency, formatDateInput } from '../utils/formatters';

const TripVoucherForm = ({
  formData,
  errors = {},
  onChange,
  onSave,
  onPrint,
  onDownloadPDF,
  onReset,
  onPreview,
  isEditing = false,
  isSaving = false,
  hasUnsavedChanges = false,
  isGeneratingPDF = false
}) => {
  const handleChange = (field, value) => {
    onChange(field, value);
  };

  return (
    <div className="max-w-4xl mx-auto my-6 px-3 sm:px-6">
      
      {/* Editing or Unsaved Changes Notice Banner */}
      {isEditing && (
        <div className="no-print mb-4 p-3.5 bg-[#F8F9FA] text-[#222222] rounded-xl font-semibold flex items-center justify-between border border-[#E5E5E5]">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <span className="p-1 rounded-md bg-white text-[#222222] border border-[#E5E5E5]">
              <FileText className="w-4 h-4" />
            </span>
            <span>
              Editing Saved Voucher: <strong className="font-mono text-[#222222] underline">{formData.voucherNumber}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="text-xs bg-white hover:bg-[#F5F5F5] text-[#222222] border border-[#E5E5E5] font-bold py-1.5 px-3 rounded-lg transition-colors"
          >
            Cancel & New Voucher
          </button>
        </div>
      )}

      {/* Main Form Card */}
      <div className="bg-white rounded-2xl border border-[#E5E5E5] shadow-sm overflow-hidden text-[#222222]">
        
        {/* Form Title Strip */}
        <div className="bg-white text-[#222222] p-5 sm:p-6 border-b border-[#EEEEEE] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-widest text-[#222222]">
                DESTIN PRIVATE LIMITED
              </span>
              <span className="text-[#E5E5E5]">•</span>
              <span className="text-xs text-[#666666] font-semibold">Trip Dispatch</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#222222] mt-0.5">
              Trip Voucher Creation
            </h2>
            <p className="text-xs text-[#666666] mt-1 font-medium">
              Fill in client journey and billing details. All calculations update in real time.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPreview}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#222222] text-xs font-bold border border-[#E5E5E5] transition-colors shadow-sm"
            >
              <Eye className="w-3.5 h-3.5 text-[#222222]" />
              <span>Preview Voucher</span>
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* SECTION A: VOUCHER & VEHICLE DETAILS                           */}
        {/* ============================================================== */}
        <div className="p-5 sm:p-6 bg-white border-b border-[#EEEEEE]">
          <div className="flex items-center gap-2 mb-3.5">
            <span className="w-2 h-2 rounded-full bg-[#222222]"></span>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222]">
              Section A — Voucher & Vehicle Details
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {/* Voucher Number */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                Voucher No. <span className="text-[#D94343]">*</span>
              </label>
              <input
                type="text"
                value={formData.voucherNumber || ''}
                onChange={(e) => handleChange('voucherNumber', e.target.value.toUpperCase())}
                placeholder="e.g. DC-2026-0001"
                className={`w-full px-3 py-2 text-xs sm:text-sm font-mono font-bold rounded-lg border bg-white focus:outline-none transition-colors ${
                  errors.voucherNumber
                    ? 'border-[#D94343] ring-1 ring-[#D94343]'
                    : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                }`}
              />
              {errors.voucherNumber && (
                <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.voucherNumber}</span>
              )}
            </div>

            {/* Date */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                Date <span className="text-[#D94343]">*</span>
              </label>
              <input
                type="date"
                value={formData.date ? formatDateInput(formData.date) : formatDateInput()}
                onChange={(e) => handleChange('date', e.target.value)}
                className={`w-full px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border bg-white focus:outline-none transition-colors ${
                  errors.date
                    ? 'border-[#D94343] ring-1 ring-[#D94343]'
                    : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                }`}
              />
              {errors.date && (
                <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.date}</span>
              )}
            </div>

            {/* Vehicle Number */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                Vehicle No. <span className="text-[#D94343]">*</span>
              </label>
              <input
                type="text"
                value={formData.vehicleNumber || ''}
                onChange={(e) => handleChange('vehicleNumber', e.target.value.toUpperCase())}
                placeholder="KL 07 CD 1234"
                className={`w-full px-3 py-2 text-xs sm:text-sm font-mono font-bold uppercase rounded-lg border bg-white focus:outline-none transition-colors ${
                  errors.vehicleNumber
                    ? 'border-[#D94343] ring-1 ring-[#D94343]'
                    : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                }`}
              />
              {errors.vehicleNumber && (
                <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.vehicleNumber}</span>
              )}
            </div>

            {/* Driver Name */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                Driver Name <span className="text-[#D94343]">*</span>
              </label>
              <input
                type="text"
                value={formData.driverName || ''}
                onChange={(e) => handleChange('driverName', e.target.value)}
                placeholder="Driver full name"
                className={`w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border bg-white focus:outline-none transition-colors ${
                  errors.driverName
                    ? 'border-[#D94343] ring-1 ring-[#D94343]'
                    : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                }`}
              />
              {errors.driverName && (
                <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.driverName}</span>
              )}
            </div>

            {/* Driver Phone */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                Driver Phone <span className="text-[#D94343]">*</span>
              </label>
              <input
                type="tel"
                value={formData.driverPhone || ''}
                onChange={(e) => handleChange('driverPhone', e.target.value)}
                placeholder="10-digit mobile"
                maxLength={13}
                className={`w-full px-3 py-2 text-xs sm:text-sm font-mono font-medium rounded-lg border bg-white focus:outline-none transition-colors ${
                  errors.driverPhone
                    ? 'border-[#D94343] ring-1 ring-[#D94343]'
                    : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                }`}
              />
              {errors.driverPhone && (
                <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.driverPhone}</span>
              )}
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* SECTION B: CUSTOMER & SECTION C: TRIP DETAILS                 */}
        {/* ============================================================== */}
        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-[#EEEEEE] bg-white">
          
          {/* SECTION B: CUSTOMER DETAILS */}
          <div className="border border-[#E5E5E5] rounded-xl p-4 bg-white">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#EEEEEE]">
              <span className="w-2 h-2 rounded-full bg-[#222222]"></span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222]">
                Section B — Customer Details
              </h3>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  Customer Name <span className="text-[#D94343]">*</span>
                </label>
                <input
                  type="text"
                  value={formData.customerName || ''}
                  onChange={(e) => handleChange('customerName', e.target.value)}
                  placeholder="Passenger or Corporate Client"
                  className={`w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border bg-white focus:outline-none transition-colors ${
                    errors.customerName
                      ? 'border-[#D94343] ring-1 ring-[#D94343]'
                      : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                  }`}
                />
                {errors.customerName && (
                  <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.customerName}</span>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  Customer Phone <span className="text-[#D94343]">*</span>
                </label>
                <input
                  type="tel"
                  value={formData.customerPhone || ''}
                  onChange={(e) => handleChange('customerPhone', e.target.value)}
                  placeholder="10-digit mobile number"
                  maxLength={13}
                  className={`w-full px-3 py-2 text-xs sm:text-sm font-mono font-medium rounded-lg border bg-white focus:outline-none transition-colors ${
                    errors.customerPhone
                      ? 'border-[#D94343] ring-1 ring-[#D94343]'
                      : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                  }`}
                />
                {errors.customerPhone && (
                  <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.customerPhone}</span>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  Customer Address / Company Details
                </label>
                <textarea
                  rows={3}
                  value={formData.customerAddress || ''}
                  onChange={(e) => handleChange('customerAddress', e.target.value)}
                  placeholder="Billing address, room number, corporate account or hotel..."
                  className="w-full px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC] bg-white focus:outline-none transition-colors resize-none text-[#222222]"
                />
              </div>
            </div>
          </div>

          {/* SECTION C: TRIP DETAILS / ROUTE */}
          <div className="border border-[#E5E5E5] rounded-xl p-4 bg-white">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#EEEEEE]">
              <span className="w-2 h-2 rounded-full bg-[#222222]"></span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222]">
                Section C — Trip Details / Route
              </h3>
            </div>

            <div className="space-y-3">
              {/* Trip Type Selector */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  Trip Type
                </label>
                <select
                  value={formData.tripType || 'One Way'}
                  onChange={(e) => handleChange('tripType', e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-[#E5E5E5] bg-white text-[#222222] focus:outline-none focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC] transition-colors"
                >
                  <option value="One Way">One Way Trip</option>
                  <option value="Round Trip">Round Trip</option>
                  <option value="Airport Transfer">Airport Transfer</option>
                  <option value="Local Package">Local Package (City Use)</option>
                  <option value="Outstation">Outstation Journey</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  Pickup / Starting Location <span className="text-[#D94343]">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formData.startingLocation || ''}
                    onChange={(e) => handleChange('startingLocation', e.target.value)}
                    placeholder="e.g. Cochin International Airport (COK)"
                    className={`w-full pl-9 pr-3 py-2 text-xs sm:text-sm font-medium rounded-lg border bg-white focus:outline-none transition-colors ${
                      errors.startingLocation
                        ? 'border-[#D94343] ring-1 ring-[#D94343]'
                        : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                    }`}
                  />
                </div>
                {errors.startingLocation && (
                  <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.startingLocation}</span>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  Drop / Destination Location <span className="text-[#D94343]">*</span>
                </label>
                <div className="relative">
                  <Navigation className="w-3.5 h-3.5 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formData.destination || ''}
                    onChange={(e) => handleChange('destination', e.target.value)}
                    placeholder="e.g. Munnar Hill Resort"
                    className={`w-full pl-9 pr-3 py-2 text-xs sm:text-sm font-medium rounded-lg border bg-white focus:outline-none transition-colors ${
                      errors.destination
                        ? 'border-[#D94343] ring-1 ring-[#D94343]'
                        : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                    }`}
                  />
                </div>
                {errors.destination && (
                  <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.destination}</span>
                )}
              </div>

              {/* Intermediate Stops */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  Intermediate Stops / Via Route <span className="text-[10px] text-[#888888] font-normal">(Optional, separated by commas)</span>
                </label>
                <input
                  type="text"
                  value={Array.isArray(formData.intermediateStops) ? formData.intermediateStops.join(', ') : (formData.intermediateStops || '')}
                  onChange={(e) => handleChange('intermediateStops', e.target.value)}
                  placeholder="e.g. Aluva, Angamaly, Chalakudy"
                  className="w-full px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#E5E5E5] bg-white focus:outline-none focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC] transition-colors text-[#222222]"
                />
              </div>

              {/* Starting KM, Closing KM & Total KM */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                    Start KM <span className="text-[#D94343]">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={formData.startingKM !== undefined ? formData.startingKM : ''}
                    onChange={(e) => handleChange('startingKM', e.target.value)}
                    placeholder="0"
                    className={`w-full px-2.5 py-2 text-xs sm:text-sm font-mono font-bold rounded-lg border bg-white focus:outline-none transition-colors ${
                      errors.startingKM
                        ? 'border-[#D94343] ring-1 ring-[#D94343]'
                        : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                    Closing KM <span className="text-[#D94343]">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={formData.closingKM !== undefined ? formData.closingKM : ''}
                    onChange={(e) => handleChange('closingKM', e.target.value)}
                    placeholder="0"
                    className={`w-full px-2.5 py-2 text-xs sm:text-sm font-mono font-bold rounded-lg border bg-white focus:outline-none transition-colors ${
                      errors.closingKM
                        ? 'border-[#D94343] ring-1 ring-[#D94343]'
                        : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                    Total KM
                  </label>
                  <div className="w-full px-2.5 py-2 text-xs sm:text-sm font-mono font-bold rounded-lg border border-[#E5E5E5] bg-[#F8F9FA] text-[#222222] flex items-center justify-center">
                    {formData.totalKM || 0} km
                  </div>
                </div>
              </div>

              {errors.closingKM && (
                <span className="text-[10px] text-[#D94343] font-semibold block">{errors.closingKM}</span>
              )}
            </div>
          </div>

        </div>

        {/* ============================================================== */}
        {/* SECTION D: TIME & SECTION E: TAXI CHARGES                     */}
        {/* ============================================================== */}
        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-[#EEEEEE] bg-white">
          
          {/* SECTION D: TIME OF ENGAGEMENT */}
          <div className="border border-[#E5E5E5] rounded-xl p-4 bg-white">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#EEEEEE]">
              <span className="w-2 h-2 rounded-full bg-[#222222]"></span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222]">
                Section D — Time of Engagement
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  From Time <span className="text-[#D94343]">*</span>
                </label>
                <input
                  type="time"
                  value={formData.fromTime || ''}
                  onChange={(e) => handleChange('fromTime', e.target.value)}
                  className={`w-full px-2.5 py-2 text-xs sm:text-sm font-mono font-medium rounded-lg border bg-white focus:outline-none transition-colors ${
                    errors.fromTime
                      ? 'border-[#D94343] ring-1 ring-[#D94343]'
                      : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                  }`}
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  To Time <span className="text-[#D94343]">*</span>
                </label>
                <input
                  type="time"
                  value={formData.toTime || ''}
                  onChange={(e) => handleChange('toTime', e.target.value)}
                  className={`w-full px-2.5 py-2 text-xs sm:text-sm font-mono font-medium rounded-lg border bg-white focus:outline-none transition-colors ${
                    errors.toTime
                      ? 'border-[#D94343] ring-1 ring-[#D94343]'
                      : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                  }`}
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  Duration
                </label>
                <div className="w-full px-2.5 py-2 text-xs font-bold rounded-lg border border-[#E5E5E5] bg-[#F8F9FA] text-[#222222] flex items-center justify-center text-center">
                  {formData.totalHours || '0 hr'}
                </div>
              </div>
            </div>
            <p className="text-[10px] text-[#666666] mt-2 italic">
              * Supports overnight journeys crossing midnight
            </p>
          </div>

          {/* SECTION E: TAXI CHARGES */}
          <div className="border border-[#E5E5E5] rounded-xl p-4 bg-white">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#EEEEEE]">
              <span className="w-2 h-2 rounded-full bg-[#222222]"></span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222]">
                Section E — Taxi Charges
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  Taxi Charges (₹) <span className="text-[#D94343]">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={formData.taxiCharges !== undefined ? formData.taxiCharges : ''}
                  onChange={(e) => handleChange('taxiCharges', e.target.value)}
                  placeholder="0.00"
                  className={`w-full px-2.5 py-2 text-xs sm:text-sm font-mono font-bold rounded-lg border bg-white focus:outline-none transition-colors ${
                    errors.taxiCharges
                      ? 'border-[#D94343] ring-1 ring-[#D94343]'
                      : 'border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC]'
                  }`}
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  Toll / Parking (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={formData.tollParking !== undefined ? formData.tollParking : ''}
                  onChange={(e) => handleChange('tollParking', e.target.value)}
                  placeholder="0.00"
                  className="w-full px-2.5 py-2 text-xs sm:text-sm font-mono font-medium rounded-lg border border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC] bg-white focus:outline-none transition-colors text-[#222222]"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block mb-1">
                  Night Bata (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={formData.nightBata !== undefined ? formData.nightBata : ''}
                  onChange={(e) => handleChange('nightBata', e.target.value)}
                  placeholder="0.00"
                  className="w-full px-2.5 py-2 text-xs sm:text-sm font-mono font-medium rounded-lg border border-[#E5E5E5] focus:border-[#222222] focus:ring-1 focus:ring-[#222222] hover:border-[#CCCCCC] bg-white focus:outline-none transition-colors text-[#222222]"
                />
              </div>
            </div>
          </div>

        </div>

        {/* ============================================================== */}
        {/* SECTION F: PAYMENT SUMMARY (CLEAN CORPORATE WHITE STRIP)       */}
        {/* ============================================================== */}
        <div className="bg-white text-[#222222] p-5 sm:p-6 border-b border-[#EEEEEE]">
          <div className="flex items-center gap-2 mb-3.5">
            <span className="w-2 h-2 rounded-full bg-[#222222]"></span>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222]">
              Section F — Payment Summary
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 items-center">
            
            {/* Total */}
            <div className="bg-[#F8F9FA] rounded-xl p-3.5 border border-[#E5E5E5] text-center sm:text-left">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#666666] block">
                Total Charges
              </span>
              <div className="text-xl sm:text-2xl font-black text-[#222222] font-mono mt-1">
                {formatCurrency(formData.totalAmount || 0)}
              </div>
              <span className="text-[10px] text-[#666666]">
                Taxi + Toll + Night Bata
              </span>
            </div>

            {/* Advance */}
            <div className="bg-[#F8F9FA] rounded-xl p-3.5 border border-[#E5E5E5]">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#666666]">
                  Advance Paid (₹)
                </span>
                <span className="text-[10px] text-[#222222] font-bold">Editable</span>
              </div>
              <input
                type="number"
                min="0"
                step="any"
                value={formData.advance !== undefined ? formData.advance : ''}
                onChange={(e) => handleChange('advance', e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-1.5 text-base sm:text-lg font-mono font-bold text-[#222222] bg-white border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#222222] transition-colors"
              />
            </div>

            {/* Balance */}
            <div className="bg-white text-[#222222] rounded-xl p-3.5 border-2 border-[#222222] text-center sm:text-right shadow-sm">
              <span className="text-[10px] uppercase font-black tracking-widest block text-[#222222]">
                Net Balance Due
              </span>
              <div className="text-2xl sm:text-3xl font-black font-mono mt-0.5 tracking-tight text-[#222222]">
                {formatCurrency(formData.balance !== undefined ? formData.balance : formData.totalAmount || 0)}
              </div>
              <span className="text-[10px] font-semibold text-[#666666]">
                Payable on completion
              </span>
            </div>

          </div>
        </div>

        {/* ============================================================== */}
        {/* SECTION G: SIGNATURES                                          */}
        {/* ============================================================== */}
        <div className="p-5 sm:p-6 bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <div className="bg-white border border-[#E5E5E5] rounded-xl p-4">
              <SignaturePad
                label="Guest Signature"
                value={formData.guestSignature}
                onChange={(sig) => handleChange('guestSignature', sig)}
              />
            </div>

            <div className="bg-white border border-[#E5E5E5] rounded-xl p-4">
              <SignaturePad
                label="Driver Signature"
                value={formData.driverSignature}
                onChange={(sig) => handleChange('driverSignature', sig)}
              />
            </div>

          </div>
        </div>

        {/* ============================================================== */}
        {/* ACTION TOOLBAR                                                 */}
        {/* ============================================================== */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#EEEEEE] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-[#666666] font-medium">
            {isEditing ? (
              <span>Updating record: <strong className="text-[#222222] font-mono font-bold">{formData.voucherNumber}</strong></span>
            ) : (
              <span>New corporate voucher draft</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
            {/* Outline Button: Reset */}
            <button
              type="button"
              onClick={onReset}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F5F5F5] text-[#666666] hover:text-[#222222] text-xs font-semibold border border-[#E5E5E5] transition-colors flex items-center gap-1.5"
              title="Reset form"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            {/* Outline Button: Preview */}
            <button
              type="button"
              onClick={onPreview}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F5F5F5] text-[#222222] text-xs font-bold border border-[#E5E5E5] transition-colors flex items-center gap-1.5 shadow-sm"
              title="View formatted voucher"
            >
              <Eye className="w-3.5 h-3.5 text-[#222222]" />
              <span>Preview</span>
            </button>

            {/* Button: Print */}
            <button
              type="button"
              onClick={onPrint}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F5F5F5] text-[#222222] text-xs font-bold border border-[#E5E5E5] transition-colors flex items-center gap-1.5 shadow-sm"
              title="Print voucher"
            >
              <Printer className="w-3.5 h-3.5 text-[#222222]" />
              <span>Print</span>
            </button>

            {/* Button: PDF */}
            <button
              type="button"
              onClick={onDownloadPDF}
              disabled={isGeneratingPDF}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F5F5F5] text-[#222222] text-xs font-bold border border-[#E5E5E5] transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              title="Download PDF"
            >
              {isGeneratingPDF ? (
                <Loader2 className="w-3.5 h-3.5 text-[#222222] animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5 text-[#222222]" />
              )}
              <span>{isGeneratingPDF ? 'Generating...' : 'PDF'}</span>
            </button>

            {/* Primary Action Button: Save / Update (Crisp white background, strong border and bold font) */}
            <button
              type="button"
              onClick={onSave}
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-white hover:bg-[#F5F5F5] text-[#222222] text-xs font-black border-2 border-[#222222] shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4 text-[#222222]" />
              <span>{isSaving ? 'Saving...' : isEditing ? 'Update Voucher' : 'Save Voucher'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TripVoucherForm;
