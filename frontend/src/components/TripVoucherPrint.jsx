import React from 'react';
import DestinLogo from './DestinLogo';
import { formatCurrency } from '../utils/formatters';
import { extractInvoiceSummary } from '../utils/voucherAdapter';
import './TripVoucherPrint.css';

/**
 * Dedicated Premium Minimalist Print Component
 * Renders ONLY during browser printing (window.print()) on standard A4 portrait.
 */
const TripVoucherPrint = ({ voucher = {}, settings = {} }) => {
  const summary = extractInvoiceSummary(voucher);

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

  const subtotal = Number(voucher.subtotal) || 0;
  const taxPercent = Number(voucher.taxPercent) || 0;
  const taxAmount = Number(voucher.taxAmount) || 0;
  const discount = Number(voucher.discount) || 0;
  const totalAmount = Number(voucher.totalAmount) || 0;
  const advance = Number(voucher.advance) || 0;
  const balance = voucher.balance !== undefined ? Number(voucher.balance) : (totalAmount - advance);

  const hasCustomerSig = Boolean(
    voucher?.customerSignature &&
      typeof voucher.customerSignature === 'string' &&
      voucher.customerSignature.length > 20
  );
  const hasAuthorizedSig = Boolean(
    voucher?.authorizedSignature &&
      typeof voucher.authorizedSignature === 'string' &&
      voucher.authorizedSignature.length > 20
  );

  const hasDueDate = showDueDate && summary.dueDate && summary.dueDate !== '—';
  const addressLines = [addressLine1, addressLine2].filter(Boolean);

  return (
    <div className="tv-print-doc">
      {/* Top Architectural Accent */}
      <div style={{ height: '5px', width: '100%', backgroundColor: accentColor, flexShrink: 0 }} />

      <div style={{ padding: '24px 28px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          {/* 1. CORPORATE HEADER */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '20px', paddingBottom: '18px', borderBottom: '1px solid #EAEAEA' }}>
            <div>
              {showLogo && (
                <DestinLogo
                  variant="square"
                  settings={settings}
                  style={{ height: '40px', width: 'auto', display: 'block', marginBottom: '10px' }}
                />
              )}
              <div style={{ fontSize: '9pt', fontWeight: 700, color: '#111827', letterSpacing: '1.6px', textTransform: 'uppercase' }}>
                {companyName}
              </div>
              {addressLines.length > 0 && (
                <div style={{ fontSize: '8pt', color: '#6B7280', marginTop: '3px', lineHeight: 1.4 }}>
                  {addressLines.map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < addressLines.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </div>
              )}
              {phone && (
                <div style={{ fontSize: '8pt', fontWeight: 600, color: '#111827', marginTop: '3px' }}>
                  MOB: {phone}
                </div>
              )}
              {email && (
                <div style={{ fontSize: '7.5pt', color: '#6B7280', marginTop: '1px' }}>{email}</div>
              )}
              {gstin && (
                <div style={{ fontSize: '7.5pt', fontFamily: 'monospace', fontWeight: 600, color: '#374151', marginTop: '1px' }}>
                  GST NO: {gstin}
                </div>
              )}
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '20pt', fontWeight: 300, letterSpacing: '4px', color: '#111827', textTransform: 'uppercase' }}>
                {invoiceTitle}
              </div>
              <div style={{ fontSize: '10pt', fontWeight: 700, fontFamily: 'monospace', color: '#111827', marginTop: '4px' }}>
                {summary.invoiceNumber}
              </div>
              <div style={{ marginTop: '6px', fontSize: '8.5pt', fontWeight: 600, color: '#111827' }}>
                {summary.invoiceDate}
              </div>
              {hasDueDate && (
                <div style={{ marginTop: '3px', fontSize: '8.5pt' }}>
                  <span style={{ fontSize: '7.5pt', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: '#9CA3AF', marginRight: '6px' }}>
                    Due Date
                  </span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{summary.dueDate}</span>
                </div>
              )}
            </div>
          </div>

          {/* 2. OPTIONAL BILL TO */}
          {showCustomerSection && summary.hasCustomerDetails ? (
            <div style={{ padding: '16px 0 18px 0' }}>
              <div style={{ fontSize: '7.5pt', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1.4px', color: '#9CA3AF', marginBottom: '4px' }}>
                Bill To
              </div>
              {summary.customerName && (
                <div style={{ fontSize: '11pt', fontWeight: 700, color: '#111827' }}>{summary.customerName}</div>
              )}
              {summary.customerPhone && (
                <div style={{ fontSize: '8.5pt', fontFamily: 'monospace', color: '#374151', marginTop: '2px' }}>
                  {summary.customerPhone}
                </div>
              )}
              {summary.customerGstin && (
                <div style={{ fontSize: '8.5pt', fontFamily: 'monospace', fontWeight: 600, color: '#374151', marginTop: '2px' }}>
                  GST NO: {summary.customerGstin}
                </div>
              )}
              {summary.customerAddress && (
                <div style={{ fontSize: '8.5pt', color: '#6B7280', marginTop: '3px', lineHeight: 1.4, maxWidth: '340px' }}>
                  {summary.customerAddress}
                </div>
              )}
            </div>
          ) : (
            <div style={{ height: '14px' }} />
          )}

          {/* 3. MINIMALIST LINE ITEMS TABLE */}
          <table className="tv-print-min-table">
            <thead>
              <tr>
                <th style={{ width: '7%' }}>#</th>
                <th style={{ width: '48%' }}>Items</th>
                <th style={{ width: '11%', textAlign: 'right' }}>Qty</th>
                <th style={{ width: '16%', textAlign: 'right' }}>Price</th>
                <th style={{ width: '18%', textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {summary.items.length > 0 ? (
                summary.items.map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ fontFamily: 'monospace', color: '#9CA3AF', fontSize: '8pt' }}>
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td style={{ fontWeight: 500, color: '#111827' }}>{item.description || '—'}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace', color: '#374151' }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace', color: '#374151' }}>{formatCurrency(item.unitPrice, settings)}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600, color: '#111827' }}>{formatCurrency(item.total, settings)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: '#9CA3AF', padding: '16px' }}>
                    No items
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* 4. NOTES & SUMMARY */}
          <div className="tv-print-payment-box" style={{ display: 'flex', justifyContent: 'space-between', gap: '28px', paddingTop: '22px', borderTop: '1px solid #EAEAEA', marginTop: '28px' }}>
            <div style={{ flex: 1 }}>
              {showNotes && (
                <>
                  <div style={{ fontSize: '7.5pt', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1.4px', color: '#9CA3AF', marginBottom: '4px' }}>
                    Notes
                  </div>
                  <div style={{ fontSize: '8.5pt', color: '#6B7280', lineHeight: 1.45, whiteSpace: 'pre-line' }}>
                    {voucher.notes && voucher.notes.trim()
                      ? voucher.notes
                      : defaultNotes}
                  </div>
                </>
              )}
            </div>

            <div style={{ width: '240px', fontSize: '8.5pt' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280', marginBottom: '5px' }}>
                <span>Subtotal</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 500, color: '#111827' }}>{formatCurrency(subtotal, settings)}</span>
              </div>
              {taxAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280', marginBottom: '5px' }}>
                  <span>Tax ({taxPercent}%)</span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 500, color: '#111827' }}>+{formatCurrency(taxAmount, settings)}</span>
                </div>
              )}
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280', marginBottom: '5px' }}>
                  <span>Discount</span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 500, color: '#168653' }}>-{formatCurrency(discount, settings)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '6px', marginTop: '6px', borderTop: '1px solid #EAEAEA', fontSize: '9.5pt' }}>
                <span style={{ fontWeight: 600, color: '#111827' }}>Total</span>
                <strong style={{ fontFamily: 'monospace', color: '#111827' }}>{formatCurrency(totalAmount, settings)}</strong>
              </div>
              {advance > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280', marginTop: '5px' }}>
                  <span>Paid / Advance</span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 500, color: '#111827' }}>-{formatCurrency(advance, settings)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: '8px', marginTop: '8px', borderTop: '2px solid #111827' }}>
                <span style={{ fontSize: '8pt', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.2px', color: '#111827' }}>Balance Due</span>
                <strong style={{ fontFamily: 'monospace', fontSize: '12pt', color: '#111827' }}>{formatCurrency(balance, settings)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ANCHORED: SIGNATURES & FOOTER */}
        <div style={{ marginTop: 'auto', paddingTop: '28px' }}>
          {showSignatures && (
            <div className="tv-print-signatures" style={{ display: 'flex', gap: '48px' }}>
              <div style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ height: '48px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: '4px', borderBottom: '1px solid #D4D4D8' }}>
                  {hasCustomerSig && (
                    <img
                      src={voucher.customerSignature}
                      alt={customerSigLabel}
                      style={{ maxHeight: '44px', maxWidth: '160px', display: 'block' }}
                    />
                  )}
                </div>
                <div style={{ fontSize: '7.5pt', fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '1.2px', marginTop: '5px' }}>
                  {customerSigLabel}
                </div>
              </div>

              <div style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ height: '48px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: '4px', borderBottom: '1px solid #D4D4D8' }}>
                  {hasAuthorizedSig && (
                    <img
                      src={voucher.authorizedSignature}
                      alt={authorizedSigLabel}
                      style={{ maxHeight: '44px', maxWidth: '160px', display: 'block' }}
                    />
                  )}
                </div>
                <div style={{ fontSize: '7.5pt', fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '1.2px', marginTop: '5px' }}>
                  {authorizedSigLabel}
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '22px', paddingTop: '10px', borderTop: '1px solid #EAEAEA', fontSize: '7.5pt', color: '#9CA3AF' }}>
            <span>{[companyName, ...addressLines].filter(Boolean).join(' • ')}</span>
            {phone && <span style={{ fontWeight: 600, color: '#6B7280' }}>MOB: {phone}</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripVoucherPrint;
