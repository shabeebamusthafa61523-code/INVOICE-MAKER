const mongoose = require('mongoose');

const DEFAULT_SETTINGS = {
  key: 'app_settings',
  companyName: 'SUN X ENERGY SOLUTIONS',
  addressLine1: 'CHANGARAMKULAM, NANNAMMUKKU',
  addressLine2: 'P.O MALAPPURAM, KERALA-679575',
  phone: '9846458514',
  email: '',
  gstin: '',
  country: 'IN',
  currencyCode: 'INR',
  currencySymbol: '₹',
  currencyLocale: 'en-IN',
  logoDataUrl: '',
  darkLogoDataUrl: '',
  accentColor: '#111827',
  invoiceTitle: 'INVOICE',
  invoicePrefix: 'SX',
  defaultTaxPercent: 0,
  defaultNotes: 'Thank you for choosing SUN X ENERGY SOLUTIONS.',
  customerSignatureLabel: 'Customer Signature',
  authorizedSignatureLabel: 'Authorized Signatory',
  defaultTheme: 'light',
  showLogo: true,
  showCustomerSection: true,
  showDueDate: true,
  showTaxField: true,
  showDiscountField: true,
  showAdvanceField: true,
  showNotes: true,
  showSignatures: true
};

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'app_settings'
    },
    companyName: { type: String, trim: true, default: DEFAULT_SETTINGS.companyName },
    addressLine1: { type: String, trim: true, default: DEFAULT_SETTINGS.addressLine1 },
    addressLine2: { type: String, trim: true, default: DEFAULT_SETTINGS.addressLine2 },
    phone: { type: String, trim: true, default: DEFAULT_SETTINGS.phone },
    email: { type: String, trim: true, default: '' },
    gstin: { type: String, trim: true, uppercase: true, default: '' },
    country: { type: String, trim: true, uppercase: true, default: 'IN' },
    currencyCode: { type: String, trim: true, uppercase: true, default: 'INR' },
    currencySymbol: { type: String, trim: true, default: '₹' },
    currencyLocale: { type: String, trim: true, default: 'en-IN' },
    logoDataUrl: { type: String, default: '' },
    darkLogoDataUrl: { type: String, default: '' },
    accentColor: { type: String, trim: true, default: DEFAULT_SETTINGS.accentColor },
    invoiceTitle: { type: String, trim: true, default: DEFAULT_SETTINGS.invoiceTitle },
    invoicePrefix: {
      type: String,
      trim: true,
      uppercase: true,
      default: DEFAULT_SETTINGS.invoicePrefix
    },
    defaultTaxPercent: { type: Number, min: 0, max: 100, default: 0 },
    defaultNotes: { type: String, trim: true, default: DEFAULT_SETTINGS.defaultNotes },
    customerSignatureLabel: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.customerSignatureLabel
    },
    authorizedSignatureLabel: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.authorizedSignatureLabel
    },
    defaultTheme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light'
    },
    showLogo: { type: Boolean, default: true },
    showCustomerSection: { type: Boolean, default: true },
    showDueDate: { type: Boolean, default: true },
    showTaxField: { type: Boolean, default: true },
    showDiscountField: { type: Boolean, default: true },
    showAdvanceField: { type: Boolean, default: true },
    showNotes: { type: Boolean, default: true },
    showSignatures: { type: Boolean, default: true }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      }
    }
  }
);

const Settings = mongoose.model('Settings', settingsSchema);

module.exports = { Settings, DEFAULT_SETTINGS };
