import React, { useState, useEffect } from 'react';
import {
  Save,
  RotateCcw,
  Upload,
  Trash2,
  Building2,
  FileText,
  Sliders,
  Loader2,
  ArrowLeft
} from 'lucide-react';
import DestinLogo from './DestinLogo';
import { COUNTRY_CURRENCIES, getCountryCurrencyByCode } from '../utils/currencies';

const INPUT_CLASS =
  'w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-[#F3F4F6] placeholder-[#999999] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF] focus:ring-1 focus:ring-[#222222] dark:focus:ring-[#9CA3AF] transition-colors';

const readLogoFileAsDataUrl = (file) => {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return reject(new Error('Please select a valid image file (PNG, JPG, SVG, WebP).'));
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (file.type === 'image/svg+xml') {
        return resolve(dataUrl);
      }
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const maxWidth = 600;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
};

const ToggleRow = ({ label, description, checked, onChange }) => (
  <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E5E5E5] dark:border-[#1F2937] bg-[#F8F9FA] dark:bg-[#0F172A] cursor-pointer hover:border-[#CCCCCC] dark:hover:border-[#374151] transition-colors">
    <div>
      <div className="text-xs font-bold text-[#222222] dark:text-white">{label}</div>
      {description && (
        <div className="text-[11px] text-[#666666] dark:text-[#9CA3AF] mt-0.5">{description}</div>
      )}
    </div>
    <input
      type="checkbox"
      checked={Boolean(checked)}
      onChange={(e) => onChange(e.target.checked)}
      className="w-4 h-4 accent-[#111827] dark:accent-white rounded cursor-pointer shrink-0"
    />
  </label>
);

const SettingsPage = ({
  settings = {},
  onSaveSettings,
  onResetSettings,
  onBack,
  onNotify,
  theme = 'light'
}) => {
  const [draft, setDraft] = useState(settings);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const updateField = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleCountryChange = (code) => {
    const chosen = getCountryCurrencyByCode(code);
    setDraft((prev) => ({
      ...prev,
      country: chosen.code,
      currencyCode: chosen.currencyCode,
      currencySymbol: chosen.symbol,
      currencyLocale: chosen.locale
    }));
  };

  const handleLogoUpload = async (field, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readLogoFileAsDataUrl(file);
      updateField(field, dataUrl);
      onNotify?.('info', 'Logo Selected', 'Click "Save Settings" to apply the new logo everywhere.');
    } catch (err) {
      onNotify?.('error', 'Upload Failed', err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!draft.companyName || !String(draft.companyName).trim()) {
      onNotify?.('error', 'Validation Error', 'Company name cannot be empty.');
      return;
    }
    if (!draft.currencySymbol || !String(draft.currencySymbol).trim()) {
      onNotify?.('error', 'Validation Error', 'Currency symbol cannot be empty.');
      return;
    }
    setIsSaving(true);
    try {
      await onSaveSettings(draft);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    const confirmed = window.confirm('Restore all company, invoice, and visibility settings back to defaults?');
    if (!confirmed) return;
    setIsResetting(true);
    try {
      await onResetSettings();
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto my-6 px-3 sm:px-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E5E5E5] dark:border-[#1F2937] shadow-sm overflow-hidden text-[#222222] dark:text-[#F3F4F6]"
      >
        {/* Top Strip */}
        <div className="p-5 sm:p-6 border-b border-[#EEEEEE] dark:border-[#1F2937] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-widest text-[#222222] dark:text-white">
                Superadmin Control
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#222222] dark:text-white mt-0.5">
              Application & Invoice Settings
            </h2>
            <p className="text-xs text-[#666666] dark:text-[#9CA3AF] mt-1">
              Customize company details, logos, invoice numbering, default fields, and visibility toggles.
            </p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] text-xs font-bold border border-[#E5E5E5] dark:border-[#374151]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Invoice</span>
          </button>
        </div>

        {/* SECTION 1: COMPANY & BRANDING */}
        <div className="p-5 sm:p-6 border-b border-[#EEEEEE] dark:border-[#1F2937] space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#222222] dark:text-white" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222] dark:text-white">
              Company Profile & Logos
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Company Name *
              </label>
              <input
                type="text"
                value={draft.companyName || ''}
                onChange={(e) => updateField('companyName', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Mobile / Phone
              </label>
              <input
                type="text"
                value={draft.phone || ''}
                onChange={(e) => updateField('phone', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Address Line 1
              </label>
              <input
                type="text"
                value={draft.addressLine1 || ''}
                onChange={(e) => updateField('addressLine1', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Address Line 2
              </label>
              <input
                type="text"
                value={draft.addressLine2 || ''}
                onChange={(e) => updateField('addressLine2', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Email (Optional)
              </label>
              <input
                type="email"
                value={draft.email || ''}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="info@company.com"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Company GST No (Optional)
              </label>
              <input
                type="text"
                value={draft.gstin || ''}
                onChange={(e) => updateField('gstin', e.target.value.toUpperCase())}
                placeholder="e.g. 32AAAAA0000A1Z5"
                className={`${INPUT_CLASS} font-mono uppercase`}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Country & Currency
              </label>
              <select
                value={draft.country || 'IN'}
                onChange={(e) => handleCountryChange(e.target.value)}
                className={`${INPUT_CLASS} font-semibold`}
              >
                {COUNTRY_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.currencyCode} — {c.symbol})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Currency Symbol
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={8}
                  value={draft.currencySymbol || ''}
                  onChange={(e) => updateField('currencySymbol', e.target.value)}
                  placeholder="₹"
                  className={`${INPUT_CLASS} font-mono font-bold`}
                />
                <span className="px-2.5 py-2 rounded-lg bg-[#F8F9FA] dark:bg-[#0F172A] border border-[#E5E5E5] dark:border-[#374151] text-xs font-mono font-bold text-[#666666] dark:text-[#9CA3AF] shrink-0">
                  {draft.currencyCode || 'INR'}
                </span>
              </div>
            </div>
          </div>

          {/* Logo Uploads */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {/* Light Mode / Invoice Paper Logo */}
            <div className="p-4 rounded-xl border border-[#E5E5E5] dark:border-[#1F2937] bg-[#F8F9FA] dark:bg-[#0F172A] space-y-3">
              <div className="text-xs font-bold text-[#222222] dark:text-white">
                Light Mode & Invoice Logo
              </div>
              <div className="h-16 rounded-lg bg-white border border-[#E5E5E5] flex items-center justify-center p-2">
                <DestinLogo variant="square" theme="light" settings={draft} className="h-10 w-auto" />
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-xs font-semibold border border-[#E5E5E5] dark:border-[#374151] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleLogoUpload('logoDataUrl', e)}
                    className="hidden"
                  />
                </label>
                {draft.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => updateField('logoDataUrl', '')}
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] text-[#D94343] border border-[#E5E5E5] dark:border-[#374151] text-xs font-semibold inline-flex items-center gap-1"
                    title="Reset to default logo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Default</span>
                  </button>
                )}
              </div>
            </div>

            {/* Dark Mode Logo */}
            <div className="p-4 rounded-xl border border-[#E5E5E5] dark:border-[#1F2937] bg-[#F8F9FA] dark:bg-[#0F172A] space-y-3">
              <div className="text-xs font-bold text-[#222222] dark:text-white">
                Dark Mode UI Logo
              </div>
              <div className="h-16 rounded-lg bg-[#111827] border border-[#374151] flex items-center justify-center p-2">
                <DestinLogo variant="square" theme="dark" settings={draft} className="h-10 w-auto" />
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-xs font-semibold border border-[#E5E5E5] dark:border-[#374151] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Dark Logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleLogoUpload('darkLogoDataUrl', e)}
                    className="hidden"
                  />
                </label>
                {draft.darkLogoDataUrl && (
                  <button
                    type="button"
                    onClick={() => updateField('darkLogoDataUrl', '')}
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] text-[#D94343] border border-[#E5E5E5] dark:border-[#374151] text-xs font-semibold inline-flex items-center gap-1"
                    title="Reset to default dark logo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Default</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: INVOICE DEFAULTS */}
        <div className="p-5 sm:p-6 border-b border-[#EEEEEE] dark:border-[#1F2937] space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#222222] dark:text-white" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222] dark:text-white">
              Invoice Defaults & Labels
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Document Heading
              </label>
              <input
                type="text"
                value={draft.invoiceTitle || ''}
                onChange={(e) => updateField('invoiceTitle', e.target.value)}
                placeholder="INVOICE"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Invoice Number Prefix
              </label>
              <input
                type="text"
                maxLength={10}
                value={draft.invoicePrefix || ''}
                onChange={(e) => updateField('invoicePrefix', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                placeholder="SX"
                className={`${INPUT_CLASS} font-mono font-bold uppercase`}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Default Tax (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="any"
                value={draft.defaultTaxPercent !== undefined ? draft.defaultTaxPercent : 0}
                onChange={(e) => updateField('defaultTaxPercent', e.target.value)}
                className={`${INPUT_CLASS} font-mono font-bold`}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Accent Bar Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={draft.accentColor || '#111827'}
                  onChange={(e) => updateField('accentColor', e.target.value)}
                  className="h-9 w-12 rounded-lg border border-[#E5E5E5] dark:border-[#374151] bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={draft.accentColor || '#111827'}
                  onChange={(e) => updateField('accentColor', e.target.value)}
                  className={`${INPUT_CLASS} font-mono`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Customer Signature Label
              </label>
              <input
                type="text"
                value={draft.customerSignatureLabel || ''}
                onChange={(e) => updateField('customerSignatureLabel', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Authorized Signature Label
              </label>
              <input
                type="text"
                value={draft.authorizedSignatureLabel || ''}
                onChange={(e) => updateField('authorizedSignatureLabel', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Default Footer / Invoice Notes
              </label>
              <textarea
                rows={2}
                value={draft.defaultNotes || ''}
                onChange={(e) => updateField('defaultNotes', e.target.value)}
                className={`${INPUT_CLASS} resize-none`}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#666666] dark:text-[#9CA3AF] block mb-1">
                Default App Theme
              </label>
              <select
                value={draft.defaultTheme || 'light'}
                onChange={(e) => updateField('defaultTheme', e.target.value)}
                className={`${INPUT_CLASS} font-semibold`}
              >
                <option value="light">Light Theme</option>
                <option value="dark">Dark Theme</option>
              </select>
            </div>
          </div>
        </div>

        {/* SECTION 3: VISIBILITY TOGGLES */}
        <div className="p-5 sm:p-6 border-b border-[#EEEEEE] dark:border-[#1F2937] space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#222222] dark:text-white" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222] dark:text-white">
              Section & Field Visibility
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ToggleRow
              label="Show Logo on Invoice"
              description="Display company logo in invoice header"
              checked={draft.showLogo}
              onChange={(v) => updateField('showLogo', v)}
            />
            <ToggleRow
              label="Show Customer Details"
              description="Allow Bill To / Customer details in form"
              checked={draft.showCustomerSection}
              onChange={(v) => updateField('showCustomerSection', v)}
            />
            <ToggleRow
              label="Show Due Date"
              description="Include optional Due Date field"
              checked={draft.showDueDate}
              onChange={(v) => updateField('showDueDate', v)}
            />
            <ToggleRow
              label="Show Tax / GST (%)"
              description="Include Tax percentage input on invoices"
              checked={draft.showTaxField}
              onChange={(v) => updateField('showTaxField', v)}
            />
            <ToggleRow
              label={`Show Discount (${draft.currencySymbol || '₹'})`}
              description="Include Discount input on invoices"
              checked={draft.showDiscountField}
              onChange={(v) => updateField('showDiscountField', v)}
            />
            <ToggleRow
              label={`Show Paid / Advance (${draft.currencySymbol || '₹'})`}
              description="Include Paid / Advance input on invoices"
              checked={draft.showAdvanceField}
              onChange={(v) => updateField('showAdvanceField', v)}
            />
            <ToggleRow
              label="Show Notes"
              description="Include Notes section on form and invoice"
              checked={draft.showNotes}
              onChange={(v) => updateField('showNotes', v)}
            />
            <ToggleRow
              label="Show Signatures"
              description="Include Customer & Authorized Signature blocks"
              checked={draft.showSignatures}
              onChange={(v) => updateField('showSignatures', v)}
            />
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-[#F8F9FA] dark:bg-[#0F172A]">
          <button
            type="button"
            disabled={isResetting}
            onClick={handleReset}
            className="px-4 py-2 rounded-xl bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#D94343] text-xs font-bold border border-[#E5E5E5] dark:border-[#374151] inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            {isResetting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
            <span>Reset to Defaults</span>
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl bg-[#111827] dark:bg-white hover:bg-[#1F2937] dark:hover:bg-[#E5E7EB] text-white dark:text-[#111827] text-xs font-black inline-flex items-center gap-2 shadow-sm disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
