import React, { useState, useEffect, useRef, useCallback } from 'react';
import { flushSync } from 'react-dom';
import Header from './components/Header';
import SuperadminDrawer from './components/SuperadminDrawer';
import SettingsPage from './components/SettingsPage';
import TripVoucherForm from './components/TripVoucherForm';
import VoucherPreview from './components/VoucherPreview';
import SavedVouchersModal from './components/SavedVouchersModal';
import UserManagementModal from './components/UserManagementModal';
import CatalogItemsModal from './components/CatalogItemsModal';
import LoginPage from './components/LoginPage';
import AlertNotification from './components/AlertNotification';
import {
  getAuthToken,
  clearAuthToken,
  loginUser,
  fetchCurrentUser,
  fetchNextInvoiceNumber,
  createInvoice,
  updateInvoice,
  getInvoices,
  getInvoiceById,
  deleteInvoice,
  getCatalogItems,
  getPublicBranding,
  getSettings,
  updateSettings,
  resetSettings
} from './services/api';
import {
  calculateLineTotal,
  calculateInvoiceTotals,
  isValidPhone
} from './utils/calculations';
import { formatDateInput, setActiveCurrencyConfig } from './utils/formatters';
import { generateVoucherPDF } from './utils/pdfGenerator';
import {
  createEmptyLineItem,
  normalizeInvoiceForForm
} from './utils/voucherAdapter';
import DestinLogo from './components/DestinLogo';
import { Loader2, Download, AlertCircle, RefreshCw } from 'lucide-react';
import TripVoucherPrint from './components/TripVoucherPrint';

const DEFAULT_SETTINGS = {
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

const createInitialFormState = (settings = DEFAULT_SETTINGS) => ({
  invoiceNumber: '',
  date: formatDateInput(),
  dueDate: '',
  paymentStatus: 'Unpaid',
  paymentMode: 'Cash',
  customerName: '',
  customerPhone: '',
  customerAddress: '',
  customerGstin: '',
  companyGstin: '',
  items: [createEmptyLineItem()],
  subtotal: 0,
  taxPercent:
    settings?.showTaxField !== false && settings?.defaultTaxPercent
      ? String(settings.defaultTaxPercent)
      : '',
  taxAmount: 0,
  discount: '',
  totalAmount: 0,
  advance: '',
  balance: 0,
  notes: '',
  customerSignature: '',
  authorizedSignature: ''
});

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [authNotice, setAuthNotice] = useState('');
  const [isUsersModalOpen, setIsUsersModalOpen] = useState(false);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [catalogItems, setCatalogItems] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const [formData, setFormData] = useState(() => createInitialFormState(DEFAULT_SETTINGS));
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [notification, setNotification] = useState(null);
  const [activeView, setActiveView] = useState('form'); // 'form' | 'preview' | 'settings'
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [apiConnectionError, setApiConnectionError] = useState(null);
  const [printInvoiceData, setPrintInvoiceData] = useState(null);
  const [pdfInvoiceData, setPdfInvoiceData] = useState(null);
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('sunx_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {
      // Ignore storage errors
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('sunx_theme', theme);
    } catch (e) {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    setActiveCurrencyConfig(settings);
    if (settings?.companyName) {
      document.title = `${settings.companyName} — Invoice Maker`;
    }
  }, [settings]);

  // Saved invoices drawer state
  const [isSavedModalOpen, setIsSavedModalOpen] = useState(false);
  const [savedInvoices, setSavedInvoices] = useState([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const printablePreviewRef = useRef(null);

  const notify = useCallback((type, title, message) => {
    setNotification({ type, title, message });
    setTimeout(() => {
      setNotification((prev) => (prev?.message === message ? null : prev));
    }, 6000);
  }, []);

  // Load public branding & verify existing session
  useEffect(() => {
    const initApp = async () => {
      try {
        const brandingRes = await getPublicBranding();
        if (brandingRes?.data) {
          setSettings((prev) => ({ ...prev, ...brandingRes.data }));
          try {
            if (!localStorage.getItem('sunx_theme') && brandingRes.data.defaultTheme) {
              setTheme(brandingRes.data.defaultTheme);
            }
          } catch (e) {
            // Ignore
          }
        }
      } catch (e) {
        // Fallback to defaults if offline
      }

      const token = getAuthToken();
      if (!token) {
        setIsAuthChecking(false);
        return;
      }
      try {
        const user = await fetchCurrentUser();
        setCurrentUser(user);
      } catch (err) {
        clearAuthToken();
        setCurrentUser(null);
        if (err.code === 'USER_BLOCKED') {
          setAuthNotice(err.message);
        }
      } finally {
        setIsAuthChecking(false);
      }
    };

    initApp();

    const handleUnauthorized = (e) => {
      setCurrentUser(null);
      setIsUsersModalOpen(false);
      setIsSavedModalOpen(false);
      setIsDrawerOpen(false);
      setActiveView('form');
      setAuthNotice(e?.detail?.message || 'Session expired. Please sign in again.');
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const loadSettings = useCallback(async () => {
    if (!currentUser) return null;
    try {
      const res = await getSettings();
      if (res?.data) {
        setSettings((prev) => ({ ...prev, ...res.data }));
        return res.data;
      }
    } catch (err) {
      console.error('[Settings Error] Could not load settings:', err);
    }
    return null;
  }, [currentUser]);

  const loadNextInvoiceNumber = useCallback(async (overridePrefix) => {
    if (!currentUser) return;
    try {
      setApiConnectionError(null);
      const nextNumber = await fetchNextInvoiceNumber();
      setFormData((prev) => ({
        ...prev,
        invoiceNumber: nextNumber,
        date: formatDateInput()
      }));
      setHasUnsavedChanges(false);
    } catch (err) {
      console.error('[Invoice API Error] Could not load next invoice number:', err);
      setApiConnectionError(err.message || 'Could not connect to invoice server');
      const prefix = overridePrefix || settings?.invoicePrefix || 'SX';
      setFormData((prev) => ({
        ...prev,
        invoiceNumber: prev.invoiceNumber || `${prefix}-OFFLINE-DRAFT`,
        date: formatDateInput()
      }));
    }
  }, [currentUser, settings?.invoicePrefix]);

  const loadSavedInvoices = useCallback(async (search = searchTerm, date = dateFilter) => {
    if (!currentUser) return;
    setIsLoadingSaved(true);
    try {
      const res = await getInvoices({ search, date });
      setSavedInvoices(res.data || []);
    } catch (err) {
      console.error('[Invoice Error] Error loading saved invoices:', err);
    } finally {
      setIsLoadingSaved(false);
    }
  }, [currentUser, searchTerm, dateFilter]);

  const loadCatalogItems = useCallback(async () => {
    if (!currentUser) return;
    try {
      const res = await getCatalogItems();
      setCatalogItems(res.data || []);
    } catch (err) {
      console.error('[Catalog Error] Error loading items:', err);
    }
  }, [currentUser]);

  const recomputeSummary = useCallback((updated) => {
    const totals = calculateInvoiceTotals(updated.items, {
      taxPercent: updated.taxPercent,
      discount: updated.discount,
      advance: updated.advance
    });
    return {
      ...updated,
      subtotal: totals.subtotal,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,
      balance: totals.balance
    };
  }, []);

  const currentUserId = currentUser?._id || currentUser?.id || null;

  useEffect(() => {
    if (!currentUserId) return;
    loadSettings().then((loaded) => {
      if (loaded && loaded.showTaxField !== false && loaded.defaultTaxPercent) {
        setFormData((prev) => {
          if (prev.taxPercent !== '' || prev._id) return prev;
          return recomputeSummary({
            ...prev,
            taxPercent: String(loaded.defaultTaxPercent)
          });
        });
      }
    });
    loadNextInvoiceNumber();
    loadSavedInvoices('', '');
    loadCatalogItems();
    // Only run initial workspace hydration when signed-in user changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  useEffect(() => {
    const handleAfterPrint = () => {
      setPrintInvoiceData(null);
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  useEffect(() => {
    if (currentUser && isSavedModalOpen) {
      loadSavedInvoices(searchTerm, dateFilter);
    }
  }, [currentUser, isSavedModalOpen, searchTerm, dateFilter, loadSavedInvoices]);

  const handleLogin = async (username, password) => {
    const res = await loginUser(username, password);
    setAuthNotice('');
    setCurrentUser(res.user);
    setActiveView('form');
    setFormData(createInitialFormState(settings));
    setEditingId(null);
  };

  const handleLogout = () => {
    clearAuthToken();
    setCurrentUser(null);
    setIsUsersModalOpen(false);
    setIsSavedModalOpen(false);
    setIsCatalogModalOpen(false);
    setIsDrawerOpen(false);
    setCatalogItems([]);
    setSavedInvoices([]);
    setActiveView('form');
    setFormData(createInitialFormState(settings));
    setEditingId(null);
    setAuthNotice('');
  };

  const applySettingsToUntouchedDraft = useCallback(
    (nextSettings, refreshPrefix = false) => {
      if (editingId || hasUnsavedChanges) return;
      if (refreshPrefix) {
        loadNextInvoiceNumber(nextSettings.invoicePrefix);
      }
      setFormData((prev) => {
        const nextTax =
          nextSettings.showTaxField !== false && nextSettings.defaultTaxPercent
            ? String(nextSettings.defaultTaxPercent)
            : '';
        return recomputeSummary({ ...prev, taxPercent: nextTax });
      });
    },
    [editingId, hasUnsavedChanges, loadNextInvoiceNumber, recomputeSummary]
  );

  const handleSaveSettings = async (nextSettings) => {
    try {
      const prevPrefix = settings.invoicePrefix;
      const res = await updateSettings(nextSettings);
      const updated = res.data;
      setSettings((prev) => ({ ...prev, ...updated }));
      notify('success', 'Settings Saved', res.message || 'Settings updated.');
      applySettingsToUntouchedDraft(updated, updated.invoicePrefix !== prevPrefix);
    } catch (err) {
      notify('error', 'Save Settings Failed', err.message || 'Could not update settings.');
    }
  };

  const handleResetSettings = async () => {
    try {
      const prevPrefix = settings.invoicePrefix;
      const res = await resetSettings();
      const restored = res.data;
      setSettings(restored);
      notify('success', 'Settings Reset', res.message || 'Default settings restored.');
      applySettingsToUntouchedDraft(restored, restored.invoicePrefix !== prevPrefix);
    } catch (err) {
      notify('error', 'Reset Failed', err.message || 'Could not reset settings.');
    }
  };

  const handleFieldChange = (field, value) => {
    setHasUnsavedChanges(true);
    if (errors[field]) {
      setErrors((prevErr) => {
        const nextErr = { ...prevErr };
        delete nextErr[field];
        return nextErr;
      });
    }

    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === 'taxPercent' || field === 'discount' || field === 'advance') {
        return recomputeSummary(updated);
      }
      return updated;
    });
  };

  const handleItemChange = (index, field, value) => {
    setHasUnsavedChanges(true);
    setErrors((prevErr) => {
      if (!prevErr.itemRows?.[index]?.[field] && !prevErr.items) return prevErr;
      const nextErr = { ...prevErr };
      delete nextErr.items;
      if (nextErr.itemRows?.[index]) {
        const nextRows = { ...nextErr.itemRows };
        nextRows[index] = { ...nextRows[index] };
        delete nextRows[index][field];
        nextErr.itemRows = nextRows;
      }
      return nextErr;
    });

    setFormData((prev) => {
      const nextItems = (prev.items || []).map((item, idx) => {
        if (idx !== index) return item;
        const updatedItem = { ...item, [field]: value };
        updatedItem.total = calculateLineTotal(updatedItem.quantity, updatedItem.unitPrice);
        return updatedItem;
      });
      return recomputeSummary({ ...prev, items: nextItems });
    });
  };

  const handleAddItem = () => {
    setHasUnsavedChanges(true);
    setFormData((prev) => ({
      ...prev,
      items: [...(prev.items || []), createEmptyLineItem()]
    }));
  };

  const handleRemoveItem = (index) => {
    setHasUnsavedChanges(true);
    setFormData((prev) => {
      if (!prev.items || prev.items.length <= 1) return prev;
      const nextItems = prev.items.filter((_, idx) => idx !== index);
      return recomputeSummary({ ...prev, items: nextItems });
    });
  };

  const handleSelectCatalogItem = (index, catalogItem) => {
    setHasUnsavedChanges(true);
    setFormData((prev) => {
      const nextItems = (prev.items || []).map((item, idx) => {
        if (idx !== index) return item;
        const qty = Number(item.quantity) > 0 ? item.quantity : 1;
        const price = catalogItem.defaultPrice !== undefined ? catalogItem.defaultPrice : item.unitPrice;
        return {
          ...item,
          description: catalogItem.name,
          quantity: qty,
          unitPrice: price,
          total: calculateLineTotal(qty, price)
        };
      });
      return recomputeSummary({ ...prev, items: nextItems });
    });
  };

  const handleInsertCatalogItem = (catalogItem) => {
    setHasUnsavedChanges(true);
    setFormData((prev) => {
      const currentItems = Array.isArray(prev.items) ? prev.items : [];
      const lastIdx = currentItems.length - 1;
      const newEntry = {
        description: catalogItem.name,
        quantity: 1,
        unitPrice: catalogItem.defaultPrice || 0,
        total: calculateLineTotal(1, catalogItem.defaultPrice || 0)
      };

      let nextItems;
      if (lastIdx >= 0 && !String(currentItems[lastIdx].description || '').trim() && !currentItems[lastIdx].unitPrice) {
        nextItems = currentItems.map((it, idx) => (idx === lastIdx ? newEntry : it));
      } else {
        nextItems = [...currentItems, newEntry];
      }
      return recomputeSummary({ ...prev, items: nextItems });
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.invoiceNumber || !formData.invoiceNumber.trim()) {
      newErrors.invoiceNumber = 'Invoice number is required';
    }
    if (!formData.date) {
      newErrors.date = 'Invoice date is required';
    }
    if (
      formData.customerPhone &&
      formData.customerPhone.trim() &&
      !isValidPhone(formData.customerPhone, settings?.country || 'IN')
    ) {
      newErrors.customerPhone =
        !settings?.country || settings.country === 'IN'
          ? 'Enter a valid 10-digit mobile or +country phone number'
          : 'Enter a valid phone number (6–15 digits)';
    }

    const items = Array.isArray(formData.items) ? formData.items : [];
    if (items.length === 0) {
      newErrors.items = 'At least one item is required';
    } else {
      const itemRows = {};
      items.forEach((item, idx) => {
        const rowErr = {};
        if (!item?.description || !String(item.description).trim()) {
          rowErr.description = 'Required';
        }
        const qty = Number(item?.quantity);
        if (item?.quantity === '' || item?.quantity === null || isNaN(qty) || qty <= 0) {
          rowErr.quantity = 'Must be > 0';
        }
        const price = Number(item?.unitPrice);
        if (item?.unitPrice === '' || item?.unitPrice === null || isNaN(price) || price < 0) {
          rowErr.unitPrice = 'Must be ≥ 0';
        }
        if (Object.keys(rowErr).length > 0) {
          itemRows[idx] = rowErr;
        }
      });
      if (Object.keys(itemRows).length > 0) {
        newErrors.itemRows = itemRows;
      }
    }

    if (formData.taxPercent !== '' && (Number(formData.taxPercent) < 0 || Number(formData.taxPercent) > 100)) {
      newErrors.taxPercent = 'Must be 0–100';
    }
    if (formData.discount !== '' && Number(formData.discount) < 0) {
      newErrors.discount = 'Cannot be negative';
    }
    if (formData.advance !== '' && Number(formData.advance) < 0) {
      newErrors.advance = 'Cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveInvoice = async () => {
    if (!validateForm()) {
      notify('error', 'Validation Check', 'Please fill in all required fields and valid line items before saving.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        items: (formData.items || []).map((item) => ({
          description: String(item.description || '').trim(),
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice)
        })),
        taxPercent: Number(formData.taxPercent) || 0,
        discount: Number(formData.discount) || 0,
        advance: Number(formData.advance) || 0
      };

      if (editingId) {
        const updated = await updateInvoice(editingId, payload);
        notify('success', 'Invoice Updated', `Invoice ${payload.invoiceNumber} successfully updated.`);
        setFormData(normalizeInvoiceForForm(updated.data));
      } else {
        const created = await createInvoice(payload);
        notify('success', 'Invoice Saved', `Invoice ${payload.invoiceNumber} created and saved.`);
        setFormData(normalizeInvoiceForForm(created.data));
        setEditingId(created.data._id);
      }

      setHasUnsavedChanges(false);
      setApiConnectionError(null);
      loadSavedInvoices();
    } catch (err) {
      console.error('[Invoice Save Error]', err);
      if (err.isNetworkError) {
        notify('error', 'Network Connection Error', 'Could not reach server.');
      } else if (err.status === 409) {
        notify('error', 'Duplicate Invoice Number', err.message);
      } else {
        notify('error', 'Save Error', err.message || 'Could not save invoice.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetForm = async () => {
    if (hasUnsavedChanges) {
      const confirmDiscard = window.confirm('You have unsaved changes on this invoice. Discard and create new?');
      if (!confirmDiscard) return;
    }
    setEditingId(null);
    setErrors({});
    let nextNum = '';
    try {
      nextNum = await fetchNextInvoiceNumber();
      setApiConnectionError(null);
    } catch (err) {
      const prefix = settings?.invoicePrefix || 'SX';
      nextNum = `${prefix}-OFFLINE-DRAFT`;
      setApiConnectionError(err.message);
      notify('error', 'Connection Notice', 'Could not retrieve invoice number from server.');
    }
    setFormData({
      ...createInitialFormState(settings),
      invoiceNumber: nextNum,
      date: formatDateInput()
    });
    setHasUnsavedChanges(false);
    setActiveView('form');
    notify('info', 'New Invoice Ready', 'Blank invoice initialized.');
  };

  const handleSelectInvoiceToEdit = async (invoice, targetView = 'form') => {
    try {
      let fullInvoice = invoice;
      if (invoice._id) {
        try {
          const freshData = await getInvoiceById(invoice._id);
          if (freshData) fullInvoice = freshData;
        } catch (e) {
          // Fallback to passed object
        }
      }

      const normalized = normalizeInvoiceForForm(fullInvoice);
      setEditingId(fullInvoice._id || null);
      setFormData(normalized);
      setErrors({});
      setHasUnsavedChanges(false);
      setIsSavedModalOpen(false);
      setActiveView(targetView);

      notify(
        'info',
        targetView === 'preview' ? 'Invoice Preview Ready' : 'Invoice Loaded for Editing',
        `${fullInvoice.invoiceNumber || 'Invoice'}${fullInvoice.customerName ? ` • ${fullInvoice.customerName}` : ''}`
      );
    } catch (err) {
      console.error('[Invoice Error] Error loading saved invoice:', err);
      notify('error', 'Load Failed', 'Could not open saved invoice.');
    }
  };

  const handleDeleteInvoice = async (id) => {
    try {
      await deleteInvoice(id);
      notify('success', 'Invoice Deleted', 'The invoice was permanently removed.');
      loadSavedInvoices();
      if (editingId === id) {
        handleResetForm();
      }
    } catch (err) {
      notify('error', 'Delete Failed', err.message || 'Failed to delete invoice');
    }
  };

  const handlePrint = (invoiceData = null) => {
    const isInvoiceObject =
      invoiceData &&
      typeof invoiceData === 'object' &&
      ('invoiceNumber' in invoiceData || 'items' in invoiceData);
    const targetInvoice = isInvoiceObject ? normalizeInvoiceForForm(invoiceData) : formData;

    flushSync(() => {
      setPrintInvoiceData(targetInvoice);
    });

    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
      }, 40);
    });
  };

  const handleDownloadPDF = async (invoiceData = null) => {
    if (isGeneratingPDF) return;

    const isInvoiceObject =
      invoiceData &&
      typeof invoiceData === 'object' &&
      ('invoiceNumber' in invoiceData || 'items' in invoiceData);

    if (isInvoiceObject) {
      const normalized = normalizeInvoiceForForm(invoiceData);
      flushSync(() => {
        setPdfInvoiceData(normalized);
      });
    }

    const targetElement =
      printablePreviewRef.current || document.querySelector('.voucher-container');

    if (!targetElement) {
      setPdfInvoiceData(null);
      notify('error', 'PDF Error', 'Invoice preview is not ready for export.');
      return;
    }

    try {
      setIsGeneratingPDF(true);
      const docNum = isInvoiceObject
        ? (invoiceData.invoiceNumber || 'INVOICE')
        : (formData.invoiceNumber || 'INVOICE');

      await generateVoucherPDF(targetElement, docNum, settings?.invoicePrefix || 'SX');
      notify('success', 'PDF Downloaded', `Invoice ${docNum}.pdf exported cleanly.`);
    } catch (err) {
      notify('error', 'PDF Generation Failed', err.message || 'Could not generate PDF.');
    } finally {
      setIsGeneratingPDF(false);
      setPdfInvoiceData(null);
    }
  };

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0B0F17] text-[#222222] dark:text-[#F3F4F6] flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm font-semibold">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <LoginPage
        onLoginSuccess={handleLogin}
        theme={theme}
        onChangeTheme={setTheme}
        notice={authNotice}
        branding={settings}
      />
    );
  }

  const footerAddress = [settings?.addressLine1, settings?.addressLine2].filter(Boolean).join(', ');

  return (
    <>
      {/* Hidden offscreen invoice container for PDF capture */}
      <div
        id="pdf-capture-container"
        className="pdf-capture-container"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '800px',
          minWidth: '800px',
          maxWidth: '800px',
          zIndex: -9999,
          pointerEvents: 'none'
        }}
        aria-hidden="true"
      >
        <VoucherPreview formData={pdfInvoiceData || formData} previewRef={printablePreviewRef} settings={settings} />
      </div>

      <div className="no-print min-h-screen bg-white dark:bg-[#0B0F17] text-[#222222] dark:text-[#F3F4F6] flex flex-col font-sans transition-colors duration-200">
        <Header
          onNewVoucher={handleResetForm}
          onOpenSaved={() => setIsSavedModalOpen(true)}
          savedCount={savedInvoices.length}
          activeView={activeView}
          onToggleView={setActiveView}
          theme={theme}
          onChangeTheme={setTheme}
          user={currentUser}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onLogout={handleLogout}
          settings={settings}
        />

        {apiConnectionError && (
          <div className="no-print bg-[#F8F9FA] dark:bg-[#111827] border-b border-[#E5E5E5] dark:border-[#1F2937] px-4 py-2.5 text-xs text-[#222222] dark:text-[#F3F4F6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#222222] dark:text-[#F3F4F6] shrink-0" />
              <span>
                <strong>Server Connection Notice:</strong> {apiConnectionError}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                loadNextInvoiceNumber();
                loadSavedInvoices();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] border border-[#E5E5E5] dark:border-[#374151] rounded font-bold text-[#222222] dark:text-[#F3F4F6] transition-colors shrink-0"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry Connection</span>
            </button>
          </div>
        )}

        <main className="flex-1 pb-12">
          {activeView === 'settings' && currentUser.role === 'superadmin' ? (
            <SettingsPage
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onResetSettings={handleResetSettings}
              onBack={() => setActiveView('form')}
              onNotify={notify}
              theme={theme}
            />
          ) : activeView === 'form' ? (
            <div className="no-print">
              <TripVoucherForm
                formData={formData}
                errors={errors}
                onChange={handleFieldChange}
                onItemChange={handleItemChange}
                onAddItem={handleAddItem}
                onRemoveItem={handleRemoveItem}
                catalogItems={catalogItems}
                onSelectCatalogItem={handleSelectCatalogItem}
                onOpenManageItems={() => setIsCatalogModalOpen(true)}
                onSave={handleSaveInvoice}
                onPrint={() => handlePrint(formData)}
                onDownloadPDF={() => handleDownloadPDF(formData)}
                onReset={handleResetForm}
                onPreview={() => setActiveView('preview')}
                isEditing={Boolean(editingId)}
                isSaving={isSaving}
                isGeneratingPDF={isGeneratingPDF}
                settings={settings}
              />
            </div>
          ) : (
            <div className="max-w-4xl mx-auto my-6 px-3 sm:px-6">
              <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 bg-[#F8F9FA] dark:bg-[#111827] p-3.5 rounded-xl border border-[#E5E5E5] dark:border-[#1F2937] shadow-sm">
                <span className="text-xs font-semibold text-[#222222] dark:text-[#E5E7EB]">
                  Viewing Invoice Document: <strong className="font-mono text-[#222222] dark:text-white">{formData.invoiceNumber}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveView('form')}
                    className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] border border-[#E5E5E5] dark:border-[#374151] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-xs font-bold text-[#222222] dark:text-[#F3F4F6] transition-colors"
                  >
                    Back to Form
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePrint(formData)}
                    className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] border border-[#E5E5E5] dark:border-[#374151] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-xs font-bold text-[#222222] dark:text-[#F3F4F6] transition-colors"
                  >
                    Print
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadPDF(formData)}
                    disabled={isGeneratingPDF}
                    className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] border-2 border-[#222222] dark:border-[#E5E7EB] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-xs font-black text-[#222222] dark:text-white transition-colors flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    {isGeneratingPDF ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#222222] dark:text-white" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-[#222222] dark:text-white" />
                    )}
                    <span>{isGeneratingPDF ? 'Generating...' : 'Download PDF'}</span>
                  </button>
                </div>
              </div>

              <VoucherPreview formData={formData} settings={settings} />
            </div>
          )}
        </main>

        <footer className="no-print bg-white dark:bg-[#111827] border-t border-[#E5E5E5] dark:border-[#1F2937] py-6 px-4 mt-auto transition-colors duration-200">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <DestinLogo variant="square" theme={theme} settings={settings} className="h-6 w-auto" />
              <div className="text-xs">
                <span className="font-bold text-[#222222] dark:text-[#F3F4F6]">
                  {settings?.companyName || 'SUN X ENERGY SOLUTIONS'}
                </span>
              </div>
            </div>

            {footerAddress && (
              <p className="text-[11px] text-[#666666] dark:text-[#9CA3AF] max-w-xl leading-relaxed">
                {footerAddress}
              </p>
            )}

            {settings?.phone && (
              <div className="text-[11px] text-[#666666] dark:text-[#9CA3AF] font-medium shrink-0">
                MOB: <a href={`tel:${settings.phone}`} className="text-[#222222] dark:text-[#F3F4F6] font-bold hover:underline">{settings.phone}</a>
              </div>
            )}
          </div>
        </footer>

        <SavedVouchersModal
          isOpen={isSavedModalOpen}
          onClose={() => setIsSavedModalOpen(false)}
          onSelectVoucher={(inv) => handleSelectInvoiceToEdit(inv, 'form')}
          onViewVoucher={(inv) => handleSelectInvoiceToEdit(inv, 'preview')}
          onPrintVoucher={handlePrint}
          onDownloadVoucherPDF={handleDownloadPDF}
          onDeleteVoucher={handleDeleteInvoice}
          vouchers={savedInvoices}
          isLoading={isLoadingSaved}
          onRefresh={() => loadSavedInvoices(searchTerm, dateFilter)}
          onSearchChange={setSearchTerm}
          searchTerm={searchTerm}
          dateFilter={dateFilter}
          onDateChange={setDateFilter}
          theme={theme}
          settings={settings}
        />

        {currentUser.role === 'superadmin' && (
          <>
            <SuperadminDrawer
              isOpen={isDrawerOpen}
              onClose={() => setIsDrawerOpen(false)}
              user={currentUser}
              activeView={activeView}
              onNavigate={setActiveView}
              onOpenSaved={() => setIsSavedModalOpen(true)}
              onOpenItems={() => setIsCatalogModalOpen(true)}
              onOpenUsers={() => setIsUsersModalOpen(true)}
              savedCount={savedInvoices.length}
              theme={theme}
              onChangeTheme={setTheme}
              onLogout={handleLogout}
              settings={settings}
            />

            <UserManagementModal
              isOpen={isUsersModalOpen}
              onClose={() => setIsUsersModalOpen(false)}
              currentUser={currentUser}
              onNotify={notify}
            />
          </>
        )}

        <CatalogItemsModal
          isOpen={isCatalogModalOpen}
          onClose={() => setIsCatalogModalOpen(false)}
          onCatalogChanged={loadCatalogItems}
          onInsertItem={handleInsertCatalogItem}
          onNotify={notify}
          settings={settings}
        />

        <AlertNotification
          notification={notification}
          onClose={() => setNotification(null)}
        />
      </div>

      {/* Dedicated Print-Only Invoice Document */}
      <div className="trip-voucher-print-wrapper">
        <TripVoucherPrint voucher={printInvoiceData || formData} settings={settings} />
      </div>
    </>
  );
}

export default App;
