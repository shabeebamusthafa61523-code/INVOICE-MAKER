/**
 * Invoice Data Normalizer & Adapter
 * SUN X ENERGY SOLUTIONS
 */

import { formatDateInput, formatDateDisplay } from './formatters';
import { calculateLineTotal } from './calculations';

export const createEmptyLineItem = () => ({
  description: '',
  quantity: 1,
  unitPrice: '',
  total: 0
});

/**
 * Extracts normalized display summary for Invoice Preview, Print, and Saved list cards.
 */
export const extractInvoiceSummary = (invoice = {}) => {
  if (!invoice || typeof invoice !== 'object') {
    return {
      invoiceNumber: '—',
      invoiceDate: '—',
      dueDate: '—',
      paymentStatus: 'Unpaid',
      paymentMode: 'Cash',
      customerName: '',
      customerPhone: '',
      customerAddress: '',
      customerGstin: '',
      companyGstin: '',
      hasCustomerDetails: false,
      items: [],
      itemCount: 0,
      itemsSummary: 'No items'
    };
  }

  const items = Array.isArray(invoice.items)
    ? invoice.items.map((item) => ({
        description: String(item?.description || '').trim(),
        quantity: Number(item?.quantity) || 0,
        unitPrice: Number(item?.unitPrice) || 0,
        total:
          item?.total !== undefined && item?.total !== null
            ? Number(item.total) || 0
            : calculateLineTotal(item?.quantity, item?.unitPrice)
      }))
    : [];

  const itemDescriptions = items.map((i) => i.description).filter(Boolean);
  const itemsSummary =
    itemDescriptions.length > 0
      ? itemDescriptions.slice(0, 3).join(', ') +
        (itemDescriptions.length > 3 ? ` +${itemDescriptions.length - 3} more` : '')
      : 'No items';

  const customerName = (invoice.customerName || '').trim();
  const customerPhone = (invoice.customerPhone || '').trim();
  const customerAddress = (invoice.customerAddress || '').trim();
  const customerGstin = (invoice.customerGstin || '').trim();
  const companyGstin = (invoice.companyGstin || '').trim();
  const hasCustomerDetails = Boolean(customerName || customerPhone || customerAddress || customerGstin);

  return {
    invoiceNumber: invoice.invoiceNumber || invoice.voucherNumber || '—',
    invoiceDate: formatDateDisplay(invoice.date) || '—',
    dueDate: invoice.dueDate ? formatDateDisplay(invoice.dueDate) : '—',
    paymentStatus: invoice.paymentStatus || 'Unpaid',
    paymentMode: invoice.paymentMode || 'Cash',
    customerName,
    customerPhone,
    customerAddress,
    customerGstin,
    companyGstin,
    hasCustomerDetails,
    items,
    itemCount: items.length,
    itemsSummary
  };
};

/**
 * Prepares a saved invoice document for editing in the Invoice Form.
 */
export const normalizeInvoiceForForm = (invoice = {}) => {
  if (!invoice || typeof invoice !== 'object') return {};

  const items =
    Array.isArray(invoice.items) && invoice.items.length > 0
      ? invoice.items.map((item) => ({
          description: item?.description || '',
          quantity: item?.quantity !== undefined && item?.quantity !== null ? item.quantity : 1,
          unitPrice: item?.unitPrice !== undefined && item?.unitPrice !== null ? item.unitPrice : '',
          total:
            item?.total !== undefined && item?.total !== null
              ? Number(item.total) || 0
              : calculateLineTotal(item?.quantity, item?.unitPrice)
        }))
      : [createEmptyLineItem()];

  return {
    ...invoice,
    _id: invoice._id,
    invoiceNumber: invoice.invoiceNumber || invoice.voucherNumber || '',
    date: formatDateInput(invoice.date),
    dueDate: invoice.dueDate ? formatDateInput(invoice.dueDate) : '',
    paymentStatus: invoice.paymentStatus || 'Unpaid',
    paymentMode: invoice.paymentMode || 'Cash',
    customerName: invoice.customerName || '',
    customerPhone: invoice.customerPhone || '',
    customerAddress: invoice.customerAddress || '',
    customerGstin: invoice.customerGstin || '',
    companyGstin: invoice.companyGstin || '',
    items,
    subtotal: Number(invoice.subtotal) || 0,
    taxPercent: invoice.taxPercent !== undefined && invoice.taxPercent !== null ? invoice.taxPercent : '',
    taxAmount: Number(invoice.taxAmount) || 0,
    discount: invoice.discount !== undefined && invoice.discount !== null ? invoice.discount : '',
    totalAmount: Number(invoice.totalAmount) || 0,
    advance: invoice.advance !== undefined && invoice.advance !== null ? invoice.advance : '',
    balance: invoice.balance !== undefined && invoice.balance !== null ? Number(invoice.balance) : 0,
    notes: invoice.notes || '',
    customerSignature: invoice.customerSignature || invoice.guestSignature || '',
    authorizedSignature: invoice.authorizedSignature || invoice.driverSignature || ''
  };
};
