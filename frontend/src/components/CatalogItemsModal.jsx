import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Plus,
  Search,
  Edit,
  Trash2,
  Check,
  RefreshCw,
  Loader2,
  Package
} from 'lucide-react';
import {
  getCatalogItems,
  createCatalogItem,
  updateCatalogItem,
  deleteCatalogItem
} from '../services/api';
import { formatCurrency } from '../utils/formatters';

const CatalogItemsModal = ({
  isOpen,
  onClose,
  onCatalogChanged,
  onInsertItem,
  onNotify,
  settings = {}
}) => {
  const currencySymbol = settings?.currencySymbol || '₹';
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');

  // Add form state
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Edit / Delete inline state
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadItems = useCallback(async (searchText = search) => {
    setIsLoading(true);
    try {
      const res = await getCatalogItems(searchText);
      setItems(res.data || []);
    } catch (err) {
      onNotify?.('error', 'Items Load Failed', err.message || 'Could not load saved items.');
    } finally {
      setIsLoading(false);
    }
  }, [search, onNotify]);

  useEffect(() => {
    if (isOpen) {
      loadItems(search);
    }
  }, [isOpen, search, loadItems]);

  if (!isOpen) return null;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim()) {
      onNotify?.('error', 'Missing Item Name', 'Please enter an item / description.');
      return;
    }

    setIsAdding(true);
    try {
      const res = await createCatalogItem({
        name: newName.trim(),
        defaultPrice: newPrice === '' ? 0 : Number(newPrice)
      });
      onNotify?.('success', 'Item Added', res.message || `'${newName.trim()}' saved.`);
      setNewName('');
      setNewPrice('');
      await loadItems(search);
      onCatalogChanged?.();
    } catch (err) {
      onNotify?.('error', 'Add Failed', err.message || 'Could not add item.');
    } finally {
      setIsAdding(false);
    }
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setEditName(item.name || '');
    setEditPrice(item.defaultPrice !== undefined && item.defaultPrice !== null ? String(item.defaultPrice) : '0');
    setDeleteConfirmId(null);
  };

  const handleSaveEdit = async (id) => {
    if (!editName.trim()) {
      onNotify?.('error', 'Invalid Name', 'Item description cannot be empty.');
      return;
    }

    setBusyId(id);
    try {
      const res = await updateCatalogItem(id, {
        name: editName.trim(),
        defaultPrice: editPrice === '' ? 0 : Number(editPrice)
      });
      onNotify?.('success', 'Item Updated', res.message || 'Item updated.');
      setEditingId(null);
      await loadItems(search);
      onCatalogChanged?.();
    } catch (err) {
      onNotify?.('error', 'Update Failed', err.message || 'Could not update item.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    try {
      const res = await deleteCatalogItem(id);
      onNotify?.('success', 'Item Deleted', res.message || 'Item deleted.');
      setDeleteConfirmId(null);
      await loadItems(search);
      onCatalogChanged?.();
    } catch (err) {
      onNotify?.('error', 'Delete Failed', err.message || 'Could not delete item.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 no-print">
      <div className="bg-white dark:bg-[#111827] border border-[#E5E5E5] dark:border-[#1F2937] rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E5E5E5] dark:border-[#1F2937] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#F8F9FA] dark:bg-[#1F2937] border border-[#E5E5E5] dark:border-[#374151]">
              <Package className="w-5 h-5 text-[#222222] dark:text-white" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#222222] dark:text-white">
                Manage Items / Descriptions
              </h3>
              <p className="text-xs text-[#666666] dark:text-[#9CA3AF]">
                Add, edit, or delete reusable items & default prices for quick invoice selection
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadItems(search)}
              className="p-2 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white border border-[#E5E5E5] dark:border-[#374151]"
              title="Refresh items"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white border border-[#E5E5E5] dark:border-[#374151]"
              aria-label="Close items manager"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Add Item Form */}
          <form
            onSubmit={handleAdd}
            className="bg-[#F8F9FA] dark:bg-[#0F172A] border border-[#E5E5E5] dark:border-[#1F2937] rounded-xl p-4 space-y-3"
          >
            <div className="text-xs font-bold uppercase tracking-wider text-[#222222] dark:text-white flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Add New Item</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Item / Description (e.g. 550W Solar Panel) *"
                className="sm:col-span-6 px-3 py-2 text-xs sm:text-sm rounded-lg border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF]"
              />
              <input
                type="number"
                min="0"
                step="any"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder={`Default Price (${currencySymbol})`}
                className="sm:col-span-3 px-3 py-2 text-xs sm:text-sm font-mono font-bold rounded-lg border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF]"
              />
              <button
                type="submit"
                disabled={isAdding}
                className="sm:col-span-3 px-4 py-2 rounded-lg bg-[#111827] dark:bg-white hover:bg-[#1F2937] dark:hover:bg-[#E5E7EB] text-white dark:text-[#111827] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
              >
                {isAdding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{isAdding ? 'Adding...' : 'Add Item'}</span>
              </button>
            </div>
          </form>

          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#666666] dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved items..."
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white placeholder-[#666666] dark:placeholder-[#9CA3AF] focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF]"
            />
          </div>

          {/* Items List */}
          <div className="space-y-2">
            {isLoading && items.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#666666] dark:text-[#9CA3AF]">
                Loading saved items...
              </div>
            ) : items.length === 0 ? (
              <div className="py-10 text-center border-2 border-dashed border-[#E5E5E5] dark:border-[#374151] rounded-xl text-xs text-[#666666] dark:text-[#9CA3AF]">
                No saved items yet. Add one above to reuse it in your invoices.
              </div>
            ) : (
              items.map((item) => {
                const isEditing = editingId === item._id;
                const isBusy = busyId === item._id;

                return (
                  <div
                    key={item._id}
                    className="bg-white dark:bg-[#0F172A] border border-[#E5E5E5] dark:border-[#1F2937] rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    {isEditing ? (
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="sm:col-span-7 px-2.5 py-1.5 text-xs sm:text-sm rounded-lg border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white focus:outline-none"
                        />
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          placeholder="Price"
                          className="sm:col-span-3 px-2.5 py-1.5 text-xs sm:text-sm font-mono font-bold rounded-lg border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white focus:outline-none"
                        />
                        <div className="sm:col-span-2 flex items-center gap-1 justify-end">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleSaveEdit(item._id)}
                            className="p-1.5 rounded-lg bg-[#111827] dark:bg-white text-white dark:text-[#111827] hover:opacity-90"
                            title="Save changes"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="p-1.5 rounded-lg border border-[#E5E5E5] dark:border-[#374151] text-[#666666] dark:text-[#9CA3AF]"
                            title="Cancel edit"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-[#222222] dark:text-white break-words">
                            {item.name}
                          </div>
                          <div className="text-xs font-mono text-[#666666] dark:text-[#9CA3AF] mt-0.5">
                            Default Price: <strong className="text-[#222222] dark:text-[#E5E7EB]">{formatCurrency(item.defaultPrice || 0, settings)}</strong>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {onInsertItem && (
                            <button
                              type="button"
                              onClick={() => {
                                onInsertItem(item);
                                onClose();
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-[#F8F9FA] dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-white border border-[#E5E5E5] dark:border-[#374151] text-xs font-bold inline-flex items-center gap-1"
                              title="Add this item to current invoice"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Use</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151] text-xs font-semibold inline-flex items-center gap-1"
                            title="Edit item"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          {deleteConfirmId === item._id ? (
                            <div className="flex items-center gap-1 bg-[#F8F9FA] dark:bg-[#1F2937] p-1 rounded-lg border border-[#E5E5E5] dark:border-[#374151]">
                              <span className="text-[10px] text-[#D94343] font-bold px-1">Delete?</span>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDelete(item._id)}
                                className="px-1.5 py-0.5 bg-white dark:bg-[#111827] text-[#D94343] border border-[#D94343] text-[10px] font-bold rounded"
                              >
                                Yes
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-1.5 py-0.5 bg-white dark:bg-[#111827] text-[#666666] dark:text-[#9CA3AF] border border-[#E5E5E5] dark:border-[#374151] text-[10px] rounded"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(item._id)}
                              className="p-1.5 rounded-lg hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#666666] dark:text-[#9CA3AF] hover:text-[#D94343] border border-transparent hover:border-[#E5E5E5] dark:hover:border-[#374151]"
                              title="Delete item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#F8F9FA] dark:bg-[#0F172A] border-t border-[#E5E5E5] dark:border-[#1F2937] text-xs text-[#666666] dark:text-[#9CA3AF] flex items-center justify-between">
          <span>{items.length} saved item{items.length === 1 ? '' : 's'}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] border border-[#E5E5E5] dark:border-[#374151] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] font-semibold text-xs"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default CatalogItemsModal;
