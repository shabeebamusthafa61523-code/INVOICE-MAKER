import React, { useState } from 'react';
import {
  Save,
  Printer,
  Download,
  Loader2,
  RotateCcw,
  FileText,
  Eye,
  Plus,
  Trash2,
  ChevronDown
} from 'lucide-react';
import SignaturePad from './SignaturePad';
import { formatCurrency, formatDateInput } from '../utils/formatters';

const INPUT_BASE =
  'bg-white dark:bg-[#1F2937] text-[#222222] dark:text-[#F3F4F6] placeholder-[#999999] dark:placeholder-[#6B7280] focus:outline-none transition-colors';
const INPUT_NORMAL =
  'border-[#E5E5E5] dark:border-[#374151] focus:border-[#222222] dark:focus:border-[#9CA3AF] focus:ring-1 focus:ring-[#222222] dark:focus:ring-[#9CA3AF] hover:border-[#CCCCCC] dark:hover:border-[#4B5563]';
const INPUT_ERROR = 'border-[#D94343] ring-1 ring-[#D94343]';

const getInputBorderClass = (hasError) => (hasError ? INPUT_ERROR : INPUT_NORMAL);

const TripVoucherForm = ({
  formData,
  errors = {},
  onChange,
  onItemChange,
  onAddItem,
  onRemoveItem,
  catalogItems = [],
  onSelectCatalogItem,
  onOpenManageItems,
  onSave,
  onPrint,
  onDownloadPDF,
  onReset,
  onPreview,
  isEditing = false,
  isSaving = false,
  isGeneratingPDF = false,
  settings = {}
}) => {
  const [openDropdownIdx, setOpenDropdownIdx] = useState(null);
  const items = Array.isArray(formData.items) ? formData.items : [];
  const currencySymbol = settings?.currencySymbol || '₹';
  const showDueDate = settings?.showDueDate !== false;
  const showCustomerSection = settings?.showCustomerSection !== false;
  const showTaxField = settings?.showTaxField !== false;
  const showDiscountField = settings?.showDiscountField !== false;
  const showAdvanceField = settings?.showAdvanceField !== false;
  const showNotes = settings?.showNotes !== false;
  const showSignatures = settings?.showSignatures !== false;

  return (
    <div className="max-w-4xl mx-auto my-6 px-3 sm:px-6">
      
      {/* Editing Notice Banner */}
      {isEditing && (
        <div className="no-print mb-4 p-3.5 bg-[#F8F9FA] dark:bg-[#111827] text-[#222222] dark:text-[#F3F4F6] rounded-xl font-semibold flex items-center justify-between border border-[#E5E5E5] dark:border-[#1F2937]">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <span className="p-1 rounded-md bg-white dark:bg-[#1F2937] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151]">
              <FileText className="w-4 h-4" />
            </span>
            <span>
              Editing Saved Invoice: <strong className="font-mono text-[#222222] dark:text-white underline">{formData.invoiceNumber}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="text-xs bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151] font-bold py-1.5 px-3 rounded-lg transition-colors"
          >
            Cancel & New Invoice
          </button>
        </div>
      )}

      {/* Main Form Card */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E5E5E5] dark:border-[#1F2937] shadow-sm overflow-hidden text-[#222222] dark:text-[#F3F4F6] transition-colors duration-200">
        
        {/* Form Title Strip */}
        <div className="bg-white dark:bg-[#111827] text-[#222222] dark:text-[#F3F4F6] p-5 sm:p-6 border-b border-[#EEEEEE] dark:border-[#1F2937] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-widest text-[#222222] dark:text-white">
                {settings?.companyName || 'SUN X ENERGY SOLUTIONS'}
              </span>
              <span className="text-[#E5E5E5] dark:text-[#374151]">•</span>
              <span className="text-xs text-[#666666] dark:text-[#9CA3AF] font-semibold">Billing & Invoicing</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#222222] dark:text-white mt-0.5">
              Invoice Creation
            </h2>
            <p className="text-xs text-[#666666] dark:text-[#9CA3AF] mt-1 font-medium">
              Add items, quantities, and unit prices. Subtotal, tax, and balance update automatically.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPreview}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] text-xs font-bold border border-[#E5E5E5] dark:border-[#374151] transition-colors shadow-sm"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Invoice</span>
            </button>
          </div>
        </div>

        {/* SECTION A: INVOICE METADATA */}
        <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border-b border-[#EEEEEE] dark:border-[#1F2937]">
          <div className="flex items-center gap-2 mb-3.5">
            <span className="w-2 h-2 rounded-full bg-[#222222] dark:bg-[#F3F4F6]"></span>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222] dark:text-white">
              Section A — Invoice Details
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* Invoice Number */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Invoice No. <span className="text-[#D94343]">*</span>
              </label>
              <input
                type="text"
                value={formData.invoiceNumber || ''}
                onChange={(e) => onChange('invoiceNumber', e.target.value.toUpperCase())}
                placeholder="e.g. SX-2026-0001"
                className={`w-full px-3 py-2 text-xs sm:text-sm font-mono font-bold rounded-lg border ${INPUT_BASE} ${getInputBorderClass(errors.invoiceNumber)}`}
              />
              {errors.invoiceNumber && (
                <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.invoiceNumber}</span>
              )}
            </div>

            {/* Invoice Date */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Date <span className="text-[#D94343]">*</span>
              </label>
              <input
                type="date"
                value={formData.date ? formatDateInput(formData.date) : formatDateInput()}
                onChange={(e) => onChange('date', e.target.value)}
                className={`w-full px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border ${INPUT_BASE} ${getInputBorderClass(errors.date)}`}
              />
              {errors.date && (
                <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.date}</span>
              )}
            </div>

            {/* Due Date */}
            {showDueDate && (
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={formData.dueDate ? formatDateInput(formData.dueDate) : ''}
                  onChange={(e) => onChange('dueDate', e.target.value)}
                  className={`w-full px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border ${INPUT_BASE} ${INPUT_NORMAL}`}
                />
              </div>
            )}

            {/* Payment Mode */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Payment Mode
              </label>
              <select
                value={formData.paymentMode || 'Cash'}
                onChange={(e) => onChange('paymentMode', e.target.value)}
                className={`w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border ${INPUT_BASE} ${INPUT_NORMAL}`}
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>

            {/* Payment Status */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Status
              </label>
              <select
                value={formData.paymentStatus || 'Unpaid'}
                onChange={(e) => onChange('paymentStatus', e.target.value)}
                className={`w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border ${INPUT_BASE} ${INPUT_NORMAL}`}
              >
                <option value="Unpaid">Unpaid</option>
                <option value="Partial">Partial</option>
                <option value="Paid">Paid</option>
              </select>
            </div>

            {/* Company GST No (Optional override) */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Company GST No <span className="text-[10px] font-normal lowercase text-[#666666] dark:text-[#9CA3AF]">(optional)</span>
              </label>
              <input
                type="text"
                value={formData.companyGstin || ''}
                onChange={(e) => onChange('companyGstin', e.target.value.toUpperCase())}
                placeholder={settings?.gstin ? `Default: ${settings.gstin}` : 'e.g. 32AAAAA0000A1Z5'}
                maxLength={20}
                className={`w-full px-3 py-2 text-xs sm:text-sm font-mono uppercase font-medium rounded-lg border ${INPUT_BASE} ${INPUT_NORMAL}`}
              />
            </div>
          </div>
        </div>

        {/* SECTION B: CUSTOMER DETAILS */}
        {showCustomerSection && (
        <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border-b border-[#EEEEEE] dark:border-[#1F2937]">
          <div className="flex items-center gap-2 mb-3.5">
            <span className="w-2 h-2 rounded-full bg-[#222222] dark:bg-[#F3F4F6]"></span>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222] dark:text-white">
              Section B — Customer Details <span className="text-[10px] font-medium text-[#666666] dark:text-[#9CA3AF] normal-case">(Optional — shown on invoice only if provided)</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Customer Name
              </label>
              <input
                type="text"
                value={formData.customerName || ''}
                onChange={(e) => onChange('customerName', e.target.value)}
                placeholder="Client or Company Name"
                className={`w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border ${INPUT_BASE} ${getInputBorderClass(errors.customerName)}`}
              />
              {errors.customerName && (
                <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.customerName}</span>
              )}
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Customer Phone
              </label>
              <input
                type="tel"
                value={formData.customerPhone || ''}
                onChange={(e) => onChange('customerPhone', e.target.value)}
                placeholder={!settings?.country || settings.country === 'IN' ? '10-digit mobile or +code' : 'Phone / Mobile number'}
                maxLength={20}
                className={`w-full px-3 py-2 text-xs sm:text-sm font-mono font-medium rounded-lg border ${INPUT_BASE} ${getInputBorderClass(errors.customerPhone)}`}
              />
              {errors.customerPhone && (
                <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{errors.customerPhone}</span>
              )}
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Customer GST No
              </label>
              <input
                type="text"
                value={formData.customerGstin || ''}
                onChange={(e) => onChange('customerGstin', e.target.value.toUpperCase())}
                placeholder="e.g. 32AAAAA0000A1Z5"
                maxLength={20}
                className={`w-full px-3 py-2 text-xs sm:text-sm font-mono uppercase font-medium rounded-lg border ${INPUT_BASE} ${INPUT_NORMAL}`}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Billing / Site Address
              </label>
              <input
                type="text"
                value={formData.customerAddress || ''}
                onChange={(e) => onChange('customerAddress', e.target.value)}
                placeholder="Customer address..."
                className={`w-full px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border ${INPUT_BASE} ${INPUT_NORMAL}`}
              />
            </div>
          </div>
        </div>
        )}

        {/* SECTION C: LINE ITEMS TABLE */}
        <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border-b border-[#EEEEEE] dark:border-[#1F2937]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#222222] dark:bg-[#F3F4F6]"></span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222] dark:text-white">
                Section C — Items & Pricing
              </h3>
            </div>
            <button
              type="button"
              onClick={onAddItem}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8F9FA] dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-white text-xs font-bold border border-[#E5E5E5] dark:border-[#374151] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </button>
          </div>

          {errors.items && (
            <div className="mb-3 text-xs text-[#D94343] font-semibold">{errors.items}</div>
          )}

          <div className="space-y-2.5">
            {/* Desktop Table Header */}
            <div className="hidden sm:grid sm:grid-cols-12 gap-2.5 px-2 text-[10px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF]">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-5 flex items-center gap-1.5">
                <span>Item / Description *</span>
                <button
                  type="button"
                  onClick={onOpenManageItems}
                  className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#F8F9FA] dark:bg-[#1F2937] hover:bg-[#111827] dark:hover:bg-white text-[#222222] dark:text-white hover:text-white dark:hover:text-[#111827] border border-[#E5E5E5] dark:border-[#374151] transition-colors"
                  title="Manage saved items (Add / Edit / Delete)"
                  aria-label="Manage saved items"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
              <div className="col-span-2">Qty *</div>
              <div className="col-span-2">Price ({currencySymbol}) *</div>
              <div className="col-span-2 text-right pr-8">Total ({currencySymbol})</div>
            </div>

            {items.map((item, idx) => {
              const rowErr = errors.itemRows?.[idx] || {};
              const searchQuery = String(item.description || '').trim().toLowerCase();
              const filteredCatalog = catalogItems.filter((ci) =>
                !searchQuery || ci.name.toLowerCase().includes(searchQuery)
              );

              return (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start p-3 sm:p-2 rounded-xl border border-[#E5E5E5] dark:border-[#1F2937] bg-[#F8F9FA]/60 dark:bg-[#0F172A]"
                >
                  {/* Row Number */}
                  <div className="hidden sm:flex col-span-1 h-9 items-center justify-center text-xs font-mono font-bold text-[#666666] dark:text-[#9CA3AF]">
                    {idx + 1}
                  </div>

                  {/* Description with saved items quick picker */}
                  <div className="sm:col-span-5 relative">
                    <div className="sm:hidden flex items-center justify-between mb-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF]">
                        Item #{idx + 1} Description <span className="text-[#D94343]">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={onOpenManageItems}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white border border-[#E5E5E5] dark:border-[#374151] text-[10px] font-bold"
                        title="Manage saved items (Add / Edit / Delete)"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Manage</span>
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        value={item.description || ''}
                        onFocus={() => catalogItems.length > 0 && setOpenDropdownIdx(idx)}
                        onBlur={() => setTimeout(() => setOpenDropdownIdx((cur) => (cur === idx ? null : cur)), 160)}
                        onChange={(e) => {
                          onItemChange(idx, 'description', e.target.value);
                          if (catalogItems.length > 0) setOpenDropdownIdx(idx);
                        }}
                        placeholder="Type or select saved item..."
                        className={`w-full pl-3 ${catalogItems.length > 0 ? 'pr-8' : 'pr-3'} py-2 text-xs sm:text-sm font-medium rounded-lg border ${INPUT_BASE} ${getInputBorderClass(rowErr.description)}`}
                      />
                      {catalogItems.length > 0 && (
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setOpenDropdownIdx((cur) => (cur === idx ? null : idx));
                          }}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white"
                          title="Choose from saved items"
                          tabIndex={-1}
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {openDropdownIdx === idx && filteredCatalog.length > 0 && (
                      <div className="absolute left-0 right-0 mt-1 z-30 max-h-48 overflow-y-auto rounded-xl border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] shadow-lg divide-y divide-[#EEEEEE] dark:divide-[#374151]">
                        {filteredCatalog.map((ci) => (
                          <button
                            key={ci._id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              onSelectCatalogItem?.(idx, ci);
                              setOpenDropdownIdx(null);
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-[#F5F5F5] dark:hover:bg-[#374151] flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="font-semibold text-[#222222] dark:text-white truncate">{ci.name}</span>
                            <span className="font-mono text-[11px] text-[#666666] dark:text-[#D1D5DB] shrink-0">
                              {formatCurrency(ci.defaultPrice || 0, settings)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {rowErr.description && (
                      <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{rowErr.description}</span>
                    )}
                  </div>

                  {/* Quantity */}
                  <div className="grid grid-cols-2 sm:contents gap-2">
                    <div className="sm:col-span-2">
                      <label className="sm:hidden text-[10px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                        Qty <span className="text-[#D94343]">*</span>
                      </label>
                      <input
                        type="number"
                        min="0.001"
                        step="any"
                        value={item.quantity !== undefined ? item.quantity : ''}
                        onChange={(e) => onItemChange(idx, 'quantity', e.target.value)}
                        placeholder="1"
                        className={`w-full px-2.5 py-2 text-xs sm:text-sm font-mono font-bold rounded-lg border ${INPUT_BASE} ${getInputBorderClass(rowErr.quantity)}`}
                      />
                      {rowErr.quantity && (
                        <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{rowErr.quantity}</span>
                      )}
                    </div>

                    {/* Unit Price */}
                    <div className="sm:col-span-2">
                      <label className="sm:hidden text-[10px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                        Price ({currencySymbol}) <span className="text-[#D94343]">*</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={item.unitPrice !== undefined ? item.unitPrice : ''}
                        onChange={(e) => onItemChange(idx, 'unitPrice', e.target.value)}
                        placeholder="0.00"
                        className={`w-full px-2.5 py-2 text-xs sm:text-sm font-mono font-bold rounded-lg border ${INPUT_BASE} ${getInputBorderClass(rowErr.unitPrice)}`}
                      />
                      {rowErr.unitPrice && (
                        <span className="text-[10px] text-[#D94343] font-semibold mt-0.5 block">{rowErr.unitPrice}</span>
                      )}
                    </div>
                  </div>

                  {/* Line Total & Remove */}
                  <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-2 h-9">
                    <span className="sm:hidden text-[10px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF]">
                      Line Total:
                    </span>
                    <span className="text-xs sm:text-sm font-mono font-bold text-[#222222] dark:text-white">
                      {formatCurrency(item.total || 0, settings)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(idx)}
                      disabled={items.length <= 1}
                      className="p-1.5 rounded-lg text-[#666666] dark:text-[#9CA3AF] hover:text-[#D94343] hover:bg-white dark:hover:bg-[#1F2937] border border-transparent hover:border-[#E5E5E5] dark:hover:border-[#374151] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      title={items.length <= 1 ? 'At least one item required' : 'Remove item'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION D: PAYMENT & TAX SUMMARY */}
        <div className="bg-white dark:bg-[#111827] text-[#222222] dark:text-[#F3F4F6] p-5 sm:p-6 border-b border-[#EEEEEE] dark:border-[#1F2937]">
          <div className="flex items-center gap-2 mb-3.5">
            <span className="w-2 h-2 rounded-full bg-[#222222] dark:bg-[#F3F4F6]"></span>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222] dark:text-white">
              Section D — Summary & Payment
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Adjustments: Tax %, Discount, Paid/Advance */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {showTaxField && (
                <div className="bg-[#F8F9FA] dark:bg-[#0F172A] rounded-xl p-3 border border-[#E5E5E5] dark:border-[#1F2937]">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                    Tax / GST (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={formData.taxPercent !== undefined ? formData.taxPercent : ''}
                    onChange={(e) => onChange('taxPercent', e.target.value)}
                    placeholder="0"
                    className={`w-full px-2.5 py-1.5 text-sm font-mono font-bold rounded-lg border ${INPUT_BASE} ${getInputBorderClass(errors.taxPercent)}`}
                  />
                </div>
              )}

              {showDiscountField && (
                <div className="bg-[#F8F9FA] dark:bg-[#0F172A] rounded-xl p-3 border border-[#E5E5E5] dark:border-[#1F2937]">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                    Discount ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={formData.discount !== undefined ? formData.discount : ''}
                    onChange={(e) => onChange('discount', e.target.value)}
                    placeholder="0.00"
                    className={`w-full px-2.5 py-1.5 text-sm font-mono font-bold rounded-lg border ${INPUT_BASE} ${getInputBorderClass(errors.discount)}`}
                  />
                </div>
              )}

              {showAdvanceField && (
                <div className="bg-[#F8F9FA] dark:bg-[#0F172A] rounded-xl p-3 border border-[#E5E5E5] dark:border-[#1F2937]">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                    Paid / Advance ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={formData.advance !== undefined ? formData.advance : ''}
                    onChange={(e) => onChange('advance', e.target.value)}
                    placeholder="0.00"
                    className={`w-full px-2.5 py-1.5 text-sm font-mono font-bold rounded-lg border ${INPUT_BASE} ${getInputBorderClass(errors.advance)}`}
                  />
                </div>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="bg-[#F8F9FA] dark:bg-[#0F172A] rounded-xl p-4 border border-[#E5E5E5] dark:border-[#1F2937] space-y-2 text-xs sm:text-sm">
              <div className="flex items-center justify-between text-[#666666] dark:text-[#9CA3AF]">
                <span className="font-medium">Subtotal</span>
                <span className="font-mono font-semibold text-[#222222] dark:text-[#F3F4F6]">
                  {formatCurrency(formData.subtotal || 0, settings)}
                </span>
              </div>
              {Number(formData.taxAmount) > 0 && (
                <div className="flex items-center justify-between text-[#666666] dark:text-[#9CA3AF]">
                  <span className="font-medium">Tax ({formData.taxPercent || 0}%)</span>
                  <span className="font-mono font-semibold text-[#222222] dark:text-[#F3F4F6]">
                    +{formatCurrency(formData.taxAmount || 0, settings)}
                  </span>
                </div>
              )}
              {Number(formData.discount) > 0 && (
                <div className="flex items-center justify-between text-[#666666] dark:text-[#9CA3AF]">
                  <span className="font-medium">Discount</span>
                  <span className="font-mono font-semibold text-[#168653] dark:text-emerald-400">
                    -{formatCurrency(formData.discount || 0, settings)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-[#E5E5E5] dark:border-[#374151]">
                <span className="font-bold text-[#222222] dark:text-white">Grand Total</span>
                <span className="text-base sm:text-lg font-mono font-black text-[#222222] dark:text-white">
                  {formatCurrency(formData.totalAmount || 0, settings)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1.5 border-t border-dashed border-[#E5E5E5] dark:border-[#374151]">
                <span className="text-xs font-black uppercase tracking-wider text-[#222222] dark:text-white">
                  Net Balance Due
                </span>
                <span className="text-lg sm:text-xl font-mono font-black text-[#222222] dark:text-white">
                  {formatCurrency(formData.balance !== undefined ? formData.balance : formData.totalAmount || 0, settings)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION E: NOTES & SIGNATURES */}
        {(showNotes || showSignatures) && (
        <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] space-y-5">
          {showNotes && (
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1.5">
                Notes / Terms & Conditions (Optional)
              </label>
              <textarea
                rows={2}
                value={formData.notes || ''}
                onChange={(e) => onChange('notes', e.target.value)}
                placeholder="Warranty details, bank/UPI payment notes, or remarks..."
                className={`w-full px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border resize-none ${INPUT_BASE} ${INPUT_NORMAL}`}
              />
            </div>
          )}

          {showSignatures && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-[#0F172A] border border-[#E5E5E5] dark:border-[#1F2937] rounded-xl p-4">
                <SignaturePad
                  label={settings?.customerSignatureLabel || 'Customer Signature'}
                  value={formData.customerSignature}
                  onChange={(sig) => onChange('customerSignature', sig)}
                />
              </div>

              <div className="bg-white dark:bg-[#0F172A] border border-[#E5E5E5] dark:border-[#1F2937] rounded-xl p-4">
                <SignaturePad
                  label={settings?.authorizedSignatureLabel || 'Authorized Signatory'}
                  value={formData.authorizedSignature}
                  onChange={(sig) => onChange('authorizedSignature', sig)}
                />
              </div>
            </div>
          )}
        </div>
        )}

        {/* ACTION TOOLBAR */}
        <div className="p-4 sm:p-5 bg-white dark:bg-[#111827] border-t border-[#EEEEEE] dark:border-[#1F2937] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-[#666666] dark:text-[#9CA3AF] font-medium">
            {isEditing ? (
              <span>Updating invoice: <strong className="text-[#222222] dark:text-white font-mono font-bold">{formData.invoiceNumber}</strong></span>
            ) : (
              <span>New invoice draft • {items.length} item{items.length === 1 ? '' : 's'}</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onReset}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white text-xs font-semibold border border-[#E5E5E5] dark:border-[#374151] transition-colors flex items-center gap-1.5"
              title="Reset form"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={onPreview}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] text-xs font-bold border border-[#E5E5E5] dark:border-[#374151] transition-colors flex items-center gap-1.5 shadow-sm"
              title="View formatted invoice"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>

            <button
              type="button"
              onClick={onPrint}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] text-xs font-bold border border-[#E5E5E5] dark:border-[#374151] transition-colors flex items-center gap-1.5 shadow-sm"
              title="Print invoice"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={onDownloadPDF}
              disabled={isGeneratingPDF}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] text-xs font-bold border border-[#E5E5E5] dark:border-[#374151] transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              title="Download PDF"
            >
              {isGeneratingPDF ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{isGeneratingPDF ? 'Generating...' : 'PDF'}</span>
            </button>

            <button
              type="button"
              onClick={onSave}
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-white text-xs font-black border-2 border-[#222222] dark:border-[#E5E7EB] shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : isEditing ? 'Update Invoice' : 'Save Invoice'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TripVoucherForm;
