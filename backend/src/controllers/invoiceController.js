const Invoice = require('../models/Invoice');
const Counter = require('../models/Counter');
const { Settings, DEFAULT_SETTINGS } = require('../models/Settings');

const resolveInvoicePrefix = async () => {
  try {
    const doc = await Settings.findOne({ key: 'app_settings' }).lean();
    const prefix = doc?.invoicePrefix ? String(doc.invoicePrefix).trim().toUpperCase() : '';
    return prefix || DEFAULT_SETTINGS.invoicePrefix;
  } catch (e) {
    return DEFAULT_SETTINGS.invoicePrefix;
  }
};

/**
 * Generate the next sequential invoice number
 * Format: <PREFIX>-YYYY-XXXX (e.g. SX-2026-0001)
 */
const getNextInvoiceNumber = async (req, res, next) => {
  try {
    const prefix = await resolveInvoicePrefix();
    const currentYear = new Date().getFullYear();
    const counterId = `invoice_${prefix}_${currentYear}`;
    const legacyCounterId = prefix === 'SX' ? `invoice_${currentYear}` : null;
    const yearPrefix = `${prefix}-${currentYear}-`;

    const escapedPrefix = yearPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const yearInvoices = await Invoice.find({
      invoiceNumber: { $regex: `^${escapedPrefix}\\d+$` }
    })
      .select('invoiceNumber')
      .lean();

    let latestSeq = 0;
    for (const inv of yearInvoices) {
      const suffix = inv?.invoiceNumber?.slice(yearPrefix.length);
      const num = suffix ? parseInt(suffix, 10) : 0;
      if (num > latestSeq) {
        latestSeq = num;
      }
    }

    let counter = await Counter.findOne({ id: counterId });
    if (!counter && legacyCounterId) {
      const legacy = await Counter.findOne({ id: legacyCounterId });
      if (legacy) {
        counter = await Counter.findOneAndUpdate(
          { id: counterId },
          { $setOnInsert: { seq: legacy.seq || latestSeq } },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
      }
    }
    if (!counter) {
      counter = await Counter.findOneAndUpdate(
        { id: counterId },
        { $setOnInsert: { seq: latestSeq } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    const currentSeq = Math.max(counter.seq || 0, latestSeq);
    const nextSeq = currentSeq + 1;

    if (counter.seq < currentSeq) {
      await Counter.updateOne({ id: counterId }, { $set: { seq: currentSeq } });
    }

    const padded = String(nextSeq).padStart(4, '0');
    const nextInvoiceNumber = `${prefix}-${currentYear}-${padded}`;

    res.status(200).json({
      success: true,
      invoiceNumber: nextInvoiceNumber,
      voucherNumber: nextInvoiceNumber
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new invoice
 */
const createInvoice = async (req, res, next) => {
  try {
    const { invoiceNumber } = req.body;

    const existing = await Invoice.findOne({ invoiceNumber });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Invoice number ${invoiceNumber} already exists. Please use a unique number.`
      });
    }

    const invoice = await Invoice.create(req.body);

    const currentYear = new Date().getFullYear();
    const parts = invoiceNumber.split('-');
    if (parts.length === 3 && parts[0] && !isNaN(Number(parts[2]))) {
      const seq = parseInt(parts[2], 10);
      const counterId = `invoice_${parts[0]}_${parts[1] || currentYear}`;

      await Counter.findOneAndUpdate(
        { id: counterId },
        { $setOnInsert: { seq: 0 } },
        { upsert: true }
      );
      await Counter.updateOne(
        { id: counterId, seq: { $lt: seq } },
        { $set: { seq } }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: invoice
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all invoices with search and date filtering
 */
const getInvoices = async (req, res, next) => {
  try {
    const { search, date, startDate, endDate, page = 1, limit = 50 } = req.query;

    const query = {};

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [
        { invoiceNumber: regex },
        { customerName: regex },
        { customerPhone: regex },
        { customerAddress: regex },
        { customerGstin: regex },
        { companyGstin: regex },
        { paymentStatus: regex },
        { 'items.description': regex }
      ];
    }

    if (date) {
      const targetDate = new Date(date);
      if (!isNaN(targetDate.getTime())) {
        const startOfDay = new Date(targetDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(targetDate);
        endOfDay.setHours(23, 59, 59, 999);
        query.date = { $gte: startOfDay, $lte: endOfDay };
      }
    } else if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        const sDate = new Date(startDate);
        if (!isNaN(sDate.getTime())) {
          sDate.setHours(0, 0, 0, 0);
          query.date.$gte = sDate;
        }
      }
      if (endDate) {
        const eDate = new Date(endDate);
        if (!isNaN(eDate.getTime())) {
          eDate.setHours(23, 59, 59, 999);
          query.date.$lte = eDate;
        }
      }
      if (Object.keys(query.date).length === 0) {
        delete query.date;
      }
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 50;
    const skip = (pageNum - 1) * limitNum;

    const [invoices, total] = await Promise.all([
      Invoice.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Invoice.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: invoices.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: invoices
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single invoice by MongoDB ID or invoice number
 */
const getInvoiceById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let invoice;

    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      invoice = await Invoice.findById(id);
    } else {
      invoice = await Invoice.findOne({ invoiceNumber: id.toUpperCase() });
    }

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: `Invoice not found with identifier: ${id}`
      });
    }

    res.status(200).json({
      success: true,
      data: invoice
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update existing invoice
 */
const updateInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { invoiceNumber } = req.body;

    const existingInvoice = await Invoice.findById(id);
    if (!existingInvoice) {
      return res.status(404).json({
        success: false,
        message: `Invoice not found with ID ${id}`
      });
    }

    if (invoiceNumber && invoiceNumber !== existingInvoice.invoiceNumber) {
      const duplicate = await Invoice.findOne({
        invoiceNumber,
        _id: { $ne: id }
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: `Invoice number ${invoiceNumber} already exists on another invoice.`
        });
      }
    }

    const updated = await Invoice.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Invoice updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete an invoice
 */
const deleteInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findByIdAndDelete(id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: `Invoice not found with ID ${id}`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Invoice deleted successfully',
      data: { id }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNextInvoiceNumber,
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice
};
