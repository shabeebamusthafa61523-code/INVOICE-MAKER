/**
 * Client-side calculation utilities for SUN X ENERGY SOLUTIONS Invoice System.
 * Uses integer paise to prevent floating-point rounding errors.
 */

const toPaise = (amount) => Math.round((parseFloat(amount) || 0) * 100);
const toRupees = (paise) => Math.round(paise) / 100;

export const calculateLineTotal = (quantity, unitPrice) => {
  const qty = parseFloat(quantity);
  const price = parseFloat(unitPrice);
  if (isNaN(qty) || qty <= 0 || isNaN(price) || price < 0) return 0;
  return toRupees(Math.round(qty * toPaise(price)));
};

export const calculateInvoiceTotals = (
  items = [],
  { taxPercent = 0, discount = 0, advance = 0 } = {}
) => {
  const safeItems = Array.isArray(items) ? items : [];
  let subtotalPaise = 0;

  safeItems.forEach((item) => {
    const lineTotal = calculateLineTotal(item?.quantity, item?.unitPrice);
    subtotalPaise += toPaise(lineTotal);
  });

  const taxPct = Math.max(0, Math.min(100, parseFloat(taxPercent) || 0));
  const taxPaise = Math.round((subtotalPaise * taxPct) / 100);
  const discountPaise = Math.max(0, toPaise(discount));
  const totalPaise = Math.max(0, subtotalPaise + taxPaise - discountPaise);
  const advancePaise = Math.max(0, toPaise(advance));
  const balancePaise = totalPaise - advancePaise;

  return {
    subtotal: toRupees(subtotalPaise),
    taxAmount: toRupees(taxPaise),
    totalAmount: toRupees(totalPaise),
    balance: toRupees(balancePaise)
  };
};

export const calculateBalance = (totalAmount, advance) => {
  const total = parseFloat(totalAmount) || 0;
  const adv = parseFloat(advance) || 0;
  return toRupees(toPaise(total) - toPaise(adv));
};

export const isValidIndianPhone = (phone) => {
  if (!phone) return false;
  const cleanPhone = phone.toString().replace(/[\s\-\(\)]/g, '');
  return /^(\+91)?[6-9]\d{9}$/.test(cleanPhone);
};

export const isValidPhone = (phone, country = 'IN') => {
  if (!phone) return false;
  const cleanPhone = phone.toString().replace(/[\s\-\(\)]/g, '');
  if (!country || String(country).toUpperCase() === 'IN') {
    return /^(\+91)?[6-9]\d{9}$/.test(cleanPhone) || /^\+[1-9]\d{6,14}$/.test(cleanPhone);
  }
  return /^\+?[0-9]{6,15}$/.test(cleanPhone);
};
