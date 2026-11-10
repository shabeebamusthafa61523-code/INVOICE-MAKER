const Voucher = require('../models/Voucher');
const Counter = require('../models/Counter');

/**
 * Generate the next sequential voucher number
 * Format: DC-YYYY-XXXX (e.g. DC-2026-0001)
 */
const getNextVoucherNumber = async (req, res, next) => {
  try {
    const currentYear = new Date().getFullYear();
    const counterId = `voucher_${currentYear}`;

    // Find the latest voucher in DB for this year to prevent duplicates if DB was partially seeded
    const yearPrefix = `DC-${currentYear}-`;
    const latestVoucher = await Voucher.findOne({
      voucherNumber: { $regex: `^${yearPrefix}` }
    }).sort({ voucherNumber: -1 });

    let latestVoucherSeq = 0;
    if (latestVoucher && latestVoucher.voucherNumber) {
      const parts = latestVoucher.voucherNumber.split('-');
      if (parts.length === 3 && !isNaN(Number(parts[2]))) {
        latestVoucherSeq = parseInt(parts[2], 10);
      }
    }

    // Atomically find or initialize counter
    let counter = await Counter.findOne({ id: counterId });
    if (!counter) {
      counter = await Counter.findOneAndUpdate(
        { id: counterId },
        { $setOnInsert: { seq: latestVoucherSeq } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    // Ensure sequence never lags behind existing voucher numbers
    const currentSeq = Math.max(counter.seq || 0, latestVoucherSeq);
    const nextSeq = currentSeq + 1;

    // If counter was lagging behind existing vouchers, update it
    if (counter.seq < currentSeq) {
      await Counter.updateOne({ id: counterId }, { $set: { seq: currentSeq } });
    }

    const padded = String(nextSeq).padStart(4, '0');
    const nextVoucherNumber = `DC-${currentYear}-${padded}`;

    res.status(200).json({
      success: true,
      voucherNumber: nextVoucherNumber
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new voucher
 */
const createVoucher = async (req, res, next) => {
  try {
    const { voucherNumber } = req.body;

    // Check if voucherNumber exists
    const existing = await Voucher.findOne({ voucherNumber });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Voucher number ${voucherNumber} already exists. Please use a unique number.`
      });
    }

    const voucher = await Voucher.create(req.body);

    // If voucher follows DC-YYYY-XXXX format, advance the counter safely
    const currentYear = new Date().getFullYear();
    const parts = voucherNumber.split('-');
    if (parts.length === 3 && parts[0] === 'DC' && !isNaN(Number(parts[2]))) {
      const seq = parseInt(parts[2], 10);
      const counterId = `voucher_${parts[1] || currentYear}`;
      
      // Ensure counter document exists
      await Counter.findOneAndUpdate(
        { id: counterId },
        { $setOnInsert: { seq: 0 } },
        { upsert: true }
      );
      // Advance seq atomically only if new seq is greater than current
      await Counter.updateOne(
        { id: counterId, seq: { $lt: seq } },
        { $set: { seq } }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Trip voucher created successfully',
      data: voucher
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all vouchers with search and date filtering
 */
const getVouchers = async (req, res, next) => {
  try {
    const { search, date, startDate, endDate, page = 1, limit = 50 } = req.query;

    const query = {};

    // Search query across Voucher Number, Customer Name, and Vehicle Number (regex-escaped for safety)
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [
        { voucherNumber: regex },
        { customerName: regex },
        { vehicleNumber: regex },
        { driverName: regex },
        { driverPhone: regex },
        { customerPhone: regex },
        { startingLocation: regex },
        { destination: regex },
        { pickupLocation: regex },
        { dropLocation: regex }
      ];
    }

    // Date filtering (defensive parsing against invalid dates)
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

    const [vouchers, total] = await Promise.all([
      Voucher.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Voucher.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: vouchers.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: vouchers
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single voucher by ID
 */
const getVoucherById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let voucher;

    // Check if id is valid mongo id, or try finding by voucherNumber
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      voucher = await Voucher.findById(id);
    } else {
      voucher = await Voucher.findOne({ voucherNumber: id.toUpperCase() });
    }

    if (!voucher) {
      return res.status(404).json({
        success: false,
        message: `Voucher not found with identifier: ${id}`
      });
    }

    res.status(200).json({
      success: true,
      data: voucher
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update existing voucher
 */
const updateVoucher = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { voucherNumber } = req.body;

    const existingVoucher = await Voucher.findById(id);
    if (!existingVoucher) {
      return res.status(404).json({
        success: false,
        message: `Voucher not found with ID ${id}`
      });
    }

    // If voucherNumber is being changed, ensure it doesn't collide with another record
    if (voucherNumber && voucherNumber !== existingVoucher.voucherNumber) {
      const duplicate = await Voucher.findOne({
        voucherNumber,
        _id: { $ne: id }
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: `Voucher number ${voucherNumber} already exists on another voucher.`
        });
      }
    }

    const updated = await Voucher.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Trip voucher updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a voucher
 */
const deleteVoucher = async (req, res, next) => {
  try {
    const { id } = req.params;
    const voucher = await Voucher.findByIdAndDelete(id);

    if (!voucher) {
      return res.status(404).json({
        success: false,
        message: `Voucher not found with ID ${id}`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Voucher deleted successfully',
      data: { id }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNextVoucherNumber,
  createVoucher,
  getVouchers,
  getVoucherById,
  updateVoucher,
  deleteVoucher
};
