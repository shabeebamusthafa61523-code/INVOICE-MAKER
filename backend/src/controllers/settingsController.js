const { Settings, DEFAULT_SETTINGS } = require('../models/Settings');

const getOrCreateSettings = async () => {
  let doc = await Settings.findOne({ key: 'app_settings' });
  if (!doc) {
    doc = await Settings.create(DEFAULT_SETTINGS);
  }
  return doc;
};

/**
 * GET /api/settings/public
 * Safe branding subset for login page before authentication.
 */
const getPublicBranding = async (req, res, next) => {
  try {
    const doc = await getOrCreateSettings();
    res.status(200).json({
      success: true,
      data: {
        companyName: doc.companyName,
        addressLine1: doc.addressLine1,
        addressLine2: doc.addressLine2,
        phone: doc.phone,
        logoDataUrl: doc.logoDataUrl,
        darkLogoDataUrl: doc.darkLogoDataUrl,
        accentColor: doc.accentColor,
        defaultTheme: doc.defaultTheme,
        country: doc.country || 'IN',
        currencyCode: doc.currencyCode || 'INR',
        currencySymbol: doc.currencySymbol || '₹',
        currencyLocale: doc.currencyLocale || 'en-IN'
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/settings (Authenticated)
 */
const getSettings = async (req, res, next) => {
  try {
    const doc = await getOrCreateSettings();
    res.status(200).json({
      success: true,
      data: doc
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/settings (Superadmin only)
 */
const updateSettings = async (req, res, next) => {
  try {
    const doc = await getOrCreateSettings();

    const stringFields = [
      'companyName',
      'addressLine1',
      'addressLine2',
      'phone',
      'email',
      'gstin',
      'country',
      'currencyCode',
      'currencySymbol',
      'currencyLocale',
      'logoDataUrl',
      'darkLogoDataUrl',
      'accentColor',
      'invoiceTitle',
      'defaultNotes',
      'customerSignatureLabel',
      'authorizedSignatureLabel'
    ];

    stringFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        doc[field] = String(req.body[field]).trim();
      }
    });

    if (req.body.invoicePrefix !== undefined) {
      const cleanedPrefix = String(req.body.invoicePrefix)
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '');
      if (!cleanedPrefix || cleanedPrefix.length > 10) {
        return res.status(400).json({
          success: false,
          message: 'Invoice prefix must be 1–10 alphanumeric characters.'
        });
      }
      doc.invoicePrefix = cleanedPrefix;
    }

    if (req.body.defaultTaxPercent !== undefined) {
      const tax = req.body.defaultTaxPercent === '' ? 0 : Number(req.body.defaultTaxPercent);
      if (isNaN(tax) || tax < 0 || tax > 100) {
        return res.status(400).json({
          success: false,
          message: 'Default tax percentage must be between 0 and 100.'
        });
      }
      doc.defaultTaxPercent = Math.round(tax * 100) / 100;
    }

    if (req.body.defaultTheme === 'light' || req.body.defaultTheme === 'dark') {
      doc.defaultTheme = req.body.defaultTheme;
    }

    const booleanFields = [
      'showLogo',
      'showCustomerSection',
      'showDueDate',
      'showTaxField',
      'showDiscountField',
      'showAdvanceField',
      'showNotes',
      'showSignatures'
    ];

    booleanFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        doc[field] = Boolean(req.body[field]);
      }
    });

    if (!doc.companyName) {
      return res.status(400).json({
        success: false,
        message: 'Company name cannot be empty.'
      });
    }

    if (!doc.currencySymbol) {
      return res.status(400).json({
        success: false,
        message: 'Currency symbol cannot be empty.'
      });
    }

    await doc.save();

    res.status(200).json({
      success: true,
      message: 'Settings saved successfully.',
      data: doc
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/settings/reset (Superadmin only)
 */
const resetSettings = async (req, res, next) => {
  try {
    const doc = await Settings.findOneAndUpdate(
      { key: 'app_settings' },
      { $set: DEFAULT_SETTINGS },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Settings restored to defaults.',
      data: doc
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicBranding,
  getSettings,
  updateSettings,
  resetSettings
};
