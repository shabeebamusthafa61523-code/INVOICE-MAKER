const { calculateInvoiceTotals, isValidPhone } = require('../utils/calculations');
const { Settings } = require('../models/Settings');

const VALID_PAYMENT_STATUSES = ['Unpaid', 'Partial', 'Paid'];

const validateInvoiceInput = async (req, res, next) => {
  try {
    const resolvedInvoiceNumber = req.body.invoiceNumber || req.body.voucherNumber || '';
    const resolvedCustomerName =
      req.body.customerName ||
      (req.body.customer && typeof req.body.customer === 'object' ? req.body.customer.name : '');
    const resolvedCustomerPhone =
      req.body.customerPhone ||
      (req.body.customer && typeof req.body.customer === 'object' ? req.body.customer.phone : '');
    const resolvedCustomerAddress =
      req.body.customerAddress ||
      req.body.billingAddress ||
      (req.body.customer && typeof req.body.customer === 'object' ? req.body.customer.address : '') ||
      '';

    req.body.invoiceNumber = String(resolvedInvoiceNumber).trim().toUpperCase();
    req.body.customerName = String(resolvedCustomerName || '').trim();
    req.body.customerPhone = String(resolvedCustomerPhone || '').trim();
    req.body.customerAddress = String(resolvedCustomerAddress || '').trim();
    req.body.customerGstin = String(req.body.customerGstin || '').trim().toUpperCase();
    req.body.companyGstin = String(req.body.companyGstin || '').trim().toUpperCase();
    req.body.paymentMode = String(req.body.paymentMode || 'Cash').trim();
    req.body.notes = String(req.body.notes || '').trim();
    req.body.customerSignature = String(req.body.customerSignature || req.body.guestSignature || '');
    req.body.authorizedSignature = String(req.body.authorizedSignature || req.body.driverSignature || '');

    let activeCountry = 'IN';
    try {
      const settingsDoc = await Settings.findOne({ key: 'app_settings' }).select('country').lean();
      if (settingsDoc?.country) {
        activeCountry = settingsDoc.country;
      }
    } catch (e) {
      // Fallback to IN
    }

    const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
    const errors = [];

    if (!req.body.invoiceNumber) {
      errors.push('Invoice number is required');
    }
    if (!req.body.date) {
      errors.push('Invoice date is required');
    }
    if (req.body.customerPhone && !isValidPhone(req.body.customerPhone, activeCountry)) {
      errors.push(
        activeCountry === 'IN'
          ? 'Customer phone must be a valid 10-digit mobile or +country phone number'
          : 'Customer phone must be a valid phone number (6-15 digits)'
      );
    }

    if (rawItems.length === 0) {
      errors.push('At least one line item is required');
    } else {
      rawItems.forEach((item, index) => {
        const rowNum = index + 1;
        if (!item || !String(item.description || '').trim()) {
          errors.push(`Item #${rowNum}: description is required`);
        }
        const qty = Number(item?.quantity);
        if (item?.quantity === undefined || item?.quantity === null || item?.quantity === '' || isNaN(qty) || qty <= 0) {
          errors.push(`Item #${rowNum}: quantity must be greater than zero`);
        }
        const price = Number(item?.unitPrice);
        if (item?.unitPrice === undefined || item?.unitPrice === null || item?.unitPrice === '' || isNaN(price) || price < 0) {
          errors.push(`Item #${rowNum}: unit price must be zero or greater`);
        }
      });
    }

    const taxPercent = req.body.taxPercent !== undefined && req.body.taxPercent !== '' ? Number(req.body.taxPercent) : 0;
    const discount = req.body.discount !== undefined && req.body.discount !== '' ? Number(req.body.discount) : 0;
    const advance = req.body.advance !== undefined && req.body.advance !== '' ? Number(req.body.advance) : 0;

    if (isNaN(taxPercent) || taxPercent < 0 || taxPercent > 100) {
      errors.push('Tax percentage must be between 0 and 100');
    }
    if (isNaN(discount) || discount < 0) {
      errors.push('Discount cannot be negative');
    }
    if (isNaN(advance) || advance < 0) {
      errors.push('Paid / advance amount cannot be negative');
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    const totals = calculateInvoiceTotals(rawItems, {
      taxPercent,
      discount,
      advance
    });

    req.body.items = totals.items;
    req.body.subtotal = totals.subtotal;
    req.body.taxPercent = totals.taxPercent;
    req.body.taxAmount = totals.taxAmount;
    req.body.discount = totals.discount;
    req.body.totalAmount = totals.totalAmount;
    req.body.advance = totals.advance;
    req.body.balance = totals.balance;

    if (!req.body.dueDate) {
      req.body.dueDate = null;
    }

    const requestedStatus = req.body.paymentStatus;
    if (VALID_PAYMENT_STATUSES.includes(requestedStatus)) {
      req.body.paymentStatus = requestedStatus;
    } else if (totals.balance <= 0 && totals.totalAmount > 0) {
      req.body.paymentStatus = 'Paid';
    } else if (totals.advance > 0) {
      req.body.paymentStatus = 'Partial';
    } else {
      req.body.paymentStatus = 'Unpaid';
    }

    next();
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

module.exports = {
  validateInvoiceInput,
  validateVoucherInput: validateInvoiceInput
};
