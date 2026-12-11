/**
 * Calculation and validation utilities for SUN X ENERGY SOLUTIONS Invoice System.
 * Uses safe integer arithmetic (paise) to prevent floating-point rounding errors.
 */

const toPaise = (amount) => Math.round((parseFloat(amount) || 0) * 100);
const toRupees = (paise) => Math.round(paise) / 100;

/**
 * Calculates the total for a single line item (quantity * unitPrice).
 * @param {number|string} quantity
 * @param {number|string} unitPrice
 * @returns {number} Line total in rupees
 */
const calculateLineTotal = (quantity, unitPrice) => {
  const qty = Number(quantity);
  const price = Number(unitPrice);

  if (isNaN(qty) || qty <= 0) {
    throw new Error('Item quantity must be greater than zero');
  }
  if (isNaN(price) || price < 0) {
    throw new Error('Item unit price cannot be negative');
  }

  const totalPaise = Math.round(qty * toPaise(price));
  return toRupees(totalPaise);
};

/**
 * Calculates full invoice financial totals from items, tax, discount, and paid advance.
 * @param {Array<Object>} items
 * @param {Object} options
 * @returns {Object} Normalized items and calculated financial summary
 */
const calculateInvoiceTotals = (
  items = [],
  { taxPercent = 0, discount = 0, advance = 0 } = {}
) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('At least one invoice item is required');
  }

  const taxPct = Number(taxPercent) || 0;
  const disc = Number(discount) || 0;
  const adv = Number(advance) || 0;

  if (taxPct < 0 || taxPct > 100) {
    throw new Error('Tax percentage must be between 0 and 100');
  }
  if (disc < 0) {
    throw new Error('Discount cannot be negative');
  }
  if (adv < 0) {
    throw new Error('Advance / paid amount cannot be negative');
  }

  let subtotalPaise = 0;
  const normalizedItems = items.map((item) => {
    const qty = Number(item.quantity);
    const price = Number(item.unitPrice);
    const lineTotal = calculateLineTotal(qty, price);
    subtotalPaise += toPaise(lineTotal);

    return {
      description: String(item.description || '').trim(),
      quantity: Math.round(qty * 1000) / 1000,
      unitPrice: toRupees(toPaise(price)),
      total: lineTotal
    };
  });

  const taxPaise = Math.round((subtotalPaise * taxPct) / 100);
  const discountPaise = toPaise(disc);
  const totalPaise = Math.max(0, subtotalPaise + taxPaise - discountPaise);
  const advancePaise = toPaise(adv);
  const balancePaise = totalPaise - advancePaise;

  return {
    items: normalizedItems,
    subtotal: toRupees(subtotalPaise),
    taxPercent: Math.round(taxPct * 100) / 100,
    taxAmount: toRupees(taxPaise),
    discount: toRupees(discountPaise),
    totalAmount: toRupees(totalPaise),
    advance: toRupees(advancePaise),
    balance: toRupees(balancePaise)
  };
};

const calculateBalance = (totalAmount, advance = 0) => {
  const total = Number(totalAmount) || 0;
  const adv = Number(advance) || 0;

  if (adv < 0) {
    throw new Error('Advance amount cannot be negative');
  }

  const balancePaise = toPaise(total) - toPaise(adv);
  return toRupees(balancePaise);
};

const isValidIndianPhone = (phone) => {
  if (!phone) return false;
  const cleanPhone = phone.toString().replace(/[\s\-\(\)]/g, '');
  return /^(\+91)?[6-9]\d{9}$/.test(cleanPhone);
};

const isValidPhone = (phone, country = 'IN') => {
  if (!phone) return false;
  const cleanPhone = phone.toString().replace(/[\s\-\(\)]/g, '');
  if (!country || String(country).toUpperCase() === 'IN') {
    return /^(\+91)?[6-9]\d{9}$/.test(cleanPhone) || /^\+[1-9]\d{6,14}$/.test(cleanPhone);
  }
  return /^\+?[0-9]{6,15}$/.test(cleanPhone);
};

module.exports = {
  calculateLineTotal,
  calculateInvoiceTotals,
  calculateBalance,
  isValidIndianPhone,
  isValidPhone,
  toPaise,
  toRupees
};
