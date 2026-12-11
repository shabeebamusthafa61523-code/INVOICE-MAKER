import React from 'react';
import DestinLogo from './DestinLogo';
import { formatCurrency } from '../utils/formatters';
import { extractInvoiceSummary } from '../utils/voucherAdapter';

const VoucherPreview = ({ formData = {}, previewRef, settings = {} }) => {
  const summary = extractInvoiceSummary(formData);

  const companyName = settings?.companyName || 'SUN X ENERGY SOLUTIONS';
  const addressLine1 = settings?.addressLine1 ?? 'CHANGARAMKULAM, NANNAMMUKKU';
  const addressLine2 = settings?.addressLine2 ?? 'P.O MALAPPURAM, KERALA-679575';
  const phone = settings?.phone ?? '9846458514';
  const email = settings?.email || '';
  const gstin = summary.companyGstin || settings?.gstin || '';
  const accentColor = settings?.accentColor || '#111827';
  const invoiceTitle = settings?.invoiceTitle || 'INVOICE';
  const defaultNotes =
    settings?.defaultNotes || `Thank you for choosing ${companyName}.`;
  const customerSigLabel = settings?.customerSignatureLabel || 'Customer Signature';
  const authorizedSigLabel = settings?.authorizedSignatureLabel || 'Authorized Signatory';

  const showLogo = settings?.showLogo !== false;
  const showCustomerSection = settings?.showCustomerSection !== false;
  const showDueDate = settings?.showDueDate !== false;
  const showNotes = settings?.showNotes !== false;
  const showSignatures = settings?.showSignatures !== false;

  const subtotal = Number(formData.subtotal) || 0;
  const taxPercent = Number(formData.taxPercent) || 0;
  const taxAmount = Number(formData.taxAmount) || 0;
  const discount = Number(formData.discount) || 0;
  const totalAmount = Number(formData.totalAmount) || 0;
  const advance = Number(formData.advance) || 0;
  const balance = formData.balance !== undefined ? Number(formData.balance) : (totalAmount - advance);

  const hasCustomerSig = Boolean(
    formData.customerSignature &&
      typeof formData.customerSignature === 'string' &&
      formData.customerSignature.length > 50 &&
      formData.customerSignature.startsWith('data:image/')
  );

  const hasAuthorizedSig = Boolean(
    formData.authorizedSignature &&
      typeof formData.authorizedSignature === 'string' &&
      formData.authorizedSignature.length > 50 &&
      formData.authorizedSignature.startsWith('data:image/')
  );

  const hasDueDate = showDueDate && summary.dueDate && summary.dueDate !== '—';
  const addressLines = [addressLine1, addressLine2].filter(Boolean);

  return (
    <div className="w-full flex justify-center py-4 px-2 sm:px-4">
      <div
        ref={previewRef}
        className="voucher-container bg-white w-full max-w-4xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-2xl rounded-lg border border-[#EAEAEA] dark:border-[#374151] overflow-hidden text-[#111827] print:shadow-none print:border-none print:rounded-none"
      >
        {/* Subtle Top Architectural Accent Bar */}
        <div
          className="h-1.5 w-full print-exact"
          style={{ backgroundColor: accentColor }}
        />

        <div className="p-7 sm:p-10 min-h-[1110px] flex flex-col justify-between gap-10">
          <div className="space-y-8">
            {/* 1. HEADER */}
            <div className="flex flex-col sm:flex-row items-start justify-between gap-6 pb-7 border-b border-[#EAEAEA]">
              <div className="space-y-3">
                {showLogo && (
                  <DestinLogo variant="square" settings={settings} className="h-11 sm:h-12 w-auto" />
                )}
                <div>
                  <div className="text-[11px] font-bold tracking-[0.16em] text-[#111827] uppercase">
                    {companyName}
                  </div>
                  {addressLines.length > 0 && (
                    <p className="text-[11px] text-[#6B7280] leading-relaxed mt-1">
                      {addressLines.map((line, i) => (
                        <React.Fragment key={i}>
                          {line}
                          {i < addressLines.length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </p>
                  )}
                  <div className="text-[11px] font-semibold text-[#111827] mt-1 tracking-wide space-y-0.5">
                    {phone && <div>MOB: {phone}</div>}
                    {email && <div className="font-normal text-[#6B7280]">{email}</div>}
                    {gstin && <div className="font-mono text-[10px] text-[#374151]">GST NO: {gstin}</div>}
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right sm:pt-1 space-y-2">
                <div className="text-2xl sm:text-3xl font-light tracking-[0.22em] text-[#111827] uppercase">
                  {invoiceTitle}
                </div>
                <div className="font-mono text-sm font-bold text-[#111827] tracking-wider">
                  {summary.invoiceNumber}
                </div>
                <div className="pt-1 space-y-1 text-xs">
                  <div className="font-semibold text-[#111827] tabular-nums">
                    {summary.invoiceDate}
                  </div>
                  {hasDueDate && (
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9CA3AF] mr-2">
                        Due Date
                      </span>
                      <span className="font-semibold text-[#111827] tabular-nums">
                        {summary.dueDate}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. OPTIONAL BILL TO */}
            {showCustomerSection && summary.hasCustomerDetails && (
              <div className="space-y-1.5 pb-2">
                <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                  Bill To
                </div>
                {summary.customerName && (
                  <div className="text-base font-bold text-[#111827] tracking-tight break-words">
                    {summary.customerName}
                  </div>
                )}
                {summary.customerPhone && (
                  <div className="text-xs font-mono text-[#374151]">
                    {summary.customerPhone}
                  </div>
                )}
                {summary.customerGstin && (
                  <div className="text-xs font-mono font-semibold text-[#374151]">
                    GST NO: {summary.customerGstin}
                  </div>
                )}
                {summary.customerAddress && (
                  <p className="text-xs text-[#6B7280] leading-relaxed max-w-md break-words">
                    {summary.customerAddress}
                  </p>
                )}
              </div>
            )}

            {/* 3. LINE ITEMS TABLE */}
            <div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-y border-[#111827] text-[10px] font-bold uppercase tracking-[0.15em] text-[#111827]">
                    <th className="py-3 pr-3 w-10">#</th>
                    <th className="py-3 px-2">Items</th>
                    <th className="py-3 px-3 w-20 text-right">Qty</th>
                    <th className="py-3 px-3 w-28 text-right">Price</th>
                    <th className="py-3 pl-3 w-32 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0F0] text-xs sm:text-[13px]">
                  {summary.items.length > 0 ? (
                    summary.items.map((item, index) => (
                      <tr key={index}>
                        <td className="py-3.5 pr-3 font-mono text-[11px] text-[#9CA3AF] align-top">
                          {String(index + 1).padStart(2, '0')}
                        </td>
                        <td className="py-3.5 px-2 font-medium text-[#111827] break-words align-top">
                          {item.description || '—'}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#374151] align-top">
                          {item.quantity}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#374151] align-top">
                          {formatCurrency(item.unitPrice, settings)}
                        </td>
                        <td className="py-3.5 pl-3 text-right font-mono tabular-nums font-semibold text-[#111827] align-top">
                          {formatCurrency(item.total, settings)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#9CA3AF] text-xs italic">
                        No line items added
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* 4. NOTES & FINANCIAL SUMMARY */}
            <div className="mt-8 pt-6 border-t border-[#EAEAEA] grid grid-cols-1 sm:grid-cols-12 gap-8 items-start">
              <div className="sm:col-span-6 pt-2">
                {showNotes && (
                  <>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF] mb-1.5">
                      Notes
                    </div>
                    <p className="text-xs text-[#6B7280] leading-relaxed whitespace-pre-line">
                      {formData.notes && formData.notes.trim()
                        ? formData.notes
                        : defaultNotes}
                    </p>
                  </>
                )}
              </div>

              <div className="sm:col-span-6 flex sm:justify-end">
                <div className="w-full sm:max-w-[280px] space-y-2.5 pt-2 text-xs">
                  <div className="flex justify-between text-[#6B7280]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums font-medium text-[#111827]">
                      {formatCurrency(subtotal, settings)}
                    </span>
                  </div>

                  {taxAmount > 0 && (
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Tax ({taxPercent}%)</span>
                      <span className="font-mono tabular-nums font-medium text-[#111827]">
                        +{formatCurrency(taxAmount, settings)}
                      </span>
                    </div>
                  )}

                  {discount > 0 && (
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Discount</span>
                      <span className="font-mono tabular-nums font-medium text-[#168653]">
                        -{formatCurrency(discount, settings)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between pt-2.5 border-t border-[#EAEAEA]">
                    <span className="font-semibold text-[#111827]">Total</span>
                    <span className="font-mono tabular-nums font-bold text-sm text-[#111827]">
                      {formatCurrency(totalAmount, settings)}
                    </span>
                  </div>

                  {advance > 0 && (
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Paid / Advance</span>
                      <span className="font-mono tabular-nums font-medium text-[#111827]">
                        -{formatCurrency(advance, settings)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between items-baseline pt-3 border-t-2 border-[#111827]">
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#111827]">
                      Balance Due
                    </span>
                    <span className="font-mono tabular-nums font-bold text-lg text-[#111827]">
                      {formatCurrency(balance, settings)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5. BOTTOM ANCHORED: SIGNATURES & FOOTER */}
          <div className="mt-auto pt-6 space-y-6">
            {showSignatures && (
              <div className="grid grid-cols-2 gap-10 sm:gap-16">
                <div>
                  <div className="h-14 flex items-end justify-center pb-1.5 border-b border-[#D4D4D8]">
                    {hasCustomerSig && (
                      <img
                        src={formData.customerSignature}
                        alt={customerSigLabel}
                        className="max-h-12 max-w-[170px] object-contain"
                      />
                    )}
                  </div>
                  <div className="pt-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#6B7280] text-center">
                    {customerSigLabel}
                  </div>
                </div>

                <div>
                  <div className="h-14 flex items-end justify-center pb-1.5 border-b border-[#D4D4D8]">
                    {hasAuthorizedSig && (
                      <img
                        src={formData.authorizedSignature}
                        alt={authorizedSigLabel}
                        className="max-h-12 max-w-[170px] object-contain"
                      />
                    )}
                  </div>
                  <div className="pt-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#6B7280] text-center">
                    {authorizedSigLabel}
                  </div>
                </div>
              </div>
            )}

            <div className="pt-5 border-t border-[#EAEAEA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[10px] text-[#9CA3AF]">
              <span>
                {[companyName, ...addressLines].filter(Boolean).join(' • ')}
              </span>
              {phone && (
                <span className="font-semibold text-[#6B7280] shrink-0">
                  MOB: {phone}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoucherPreview;
