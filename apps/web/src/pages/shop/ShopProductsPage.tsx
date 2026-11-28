import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import {
  ArrowLeft,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  CheckCircle,
  AlertCircle,
  Save,
  Package,
} from 'lucide-react';

interface ShopProductsPageProps {
  onBack: () => void;
  onOpenAddProduct: () => void;
}

export const ShopProductsPage: React.FC<ShopProductsPageProps> = ({
  onBack,
  onOpenAddProduct,
}) => {
  const [shopId, setShopId] = useState<string>('');
  const [products, setProducts] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'out_of_stock' | 'low_stock'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Edit Modal State
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [editName, setEditName] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editPriceRs, setEditPriceRs] = useState('');
  const [editMrpRs, setEditMrpRs] = useState('');
  const [editStockStatus, setEditStockStatus] = useState<'in_stock' | 'out_of_stock'>('in_stock');
  const [editImage, setEditImage] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  // Delete Modal State
  const [deletingProduct, setDeletingProduct] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadShopProducts();
  }, []);

  const loadShopProducts = async () => {
    try {
      setLoading(true);
      const shopsRes = await api.getMyShops();
      if (shopsRes.success && shopsRes.shops?.length > 0) {
        const myShop = shopsRes.shops[0];
        setShopId(myShop._id);
        const prodsRes = await api.getProducts({ shopId: myShop._id });
        if (prodsRes.success && prodsRes.products) {
          setProducts(prodsRes.products);
        }
      } else {
        // Fallback: load general products if shopkeeper has not bound shopId
        const prodsRes = await api.getProducts();
        if (prodsRes.success && prodsRes.products) {
          setProducts(prodsRes.products);
        }
      }
    } catch (e) {
      console.warn('Failed to load shop products:', e);
    } finally {
      setLoading(false);
    }
  };

  const toggleStock = async (product: any) => {
    const newStatus = product.stockStatus === 'in_stock' ? 'out_of_stock' : 'in_stock';
    // Optimistic local update
    setProducts((prev) =>
      prev.map((p) => (p._id === product._id ? { ...p, stockStatus: newStatus } : p))
    );

    const targetShopId = shopId || product.shopId;
    if (targetShopId) {
      try {
        await api.updateProduct(targetShopId, product._id, { stockStatus: newStatus });
      } catch (e) {
        console.warn('Failed to update product stock:', e);
        // revert on error
        setProducts((prev) =>
          prev.map((p) => (p._id === product._id ? { ...p, stockStatus: product.stockStatus } : p))
        );
      }
    }
  };

  const handleOpenEdit = (product: any) => {
    setEditingProduct(product);
    setEditName(product.name || '');
    setEditUnit(product.unit || '1 unit');
    setEditPriceRs(String(Math.round((product.pricePaise || 0) / 100)));
    setEditMrpRs(String(Math.round((product.mrpPaise || product.pricePaise || 0) / 100)));
    setEditStockStatus(product.stockStatus === 'out_of_stock' ? 'out_of_stock' : 'in_stock');
    setEditImage(product.imageKeys?.[0] || '');
    setEditError('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setEditError('');

    const priceNum = parseFloat(editPriceRs);
    if (isNaN(priceNum) || priceNum <= 0) {
      setEditError('Please enter a valid price greater than 0.');
      return;
    }

    const mrpNum = editMrpRs ? parseFloat(editMrpRs) : priceNum;

    try {
      setSavingEdit(true);
      const targetShopId = shopId || editingProduct.shopId || 'shop-default';
      const updatedPayload: any = {
        name: editName.trim(),
        unit: editUnit.trim(),
        pricePaise: Math.round(priceNum * 100),
        mrpPaise: Math.round(mrpNum * 100),
        stockStatus: editStockStatus,
        imageKeys: editImage ? [editImage] : editingProduct.imageKeys,
      };

      const res = await api.updateProduct(targetShopId, editingProduct._id, updatedPayload);
      if (res.success) {
        setProducts((prev) =>
          prev.map((p) =>
            p._id === editingProduct._id
              ? { ...p, ...updatedPayload }
              : p
          )
        );
        setEditingProduct(null);
      } else {
        setEditError('Failed to update product');
      }
    } catch (err: any) {
      setEditError(err.message || 'Error updating product');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    try {
      setDeleting(true);
      const targetShopId = shopId || deletingProduct.shopId || 'shop-default';
      await api.deleteProduct(targetShopId, deletingProduct._id);
      setProducts((prev) => prev.filter((p) => p._id !== deletingProduct._id));
      setDeletingProduct(null);
    } catch (err) {
      console.warn('Failed to delete product:', err);
      alert('Failed to delete product. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (filter === 'out_of_stock' && p.stockStatus !== 'out_of_stock') return false;
    if (filter === 'low_stock' && p.stockStatus !== 'low_stock') return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const inStockCount = products.filter((p) => p.stockStatus === 'in_stock' || !p.stockStatus).length;
  const outOfStockCount = products.filter((p) => p.stockStatus === 'out_of_stock').length;

  return (
    <div className="space-y-4 px-4 pt-4 pb-28 font-sans select-none relative min-h-screen bg-[#f8faf9]">
      {/* 1. Header */}
      <div className="flex items-center justify-between pb-1">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-base font-bold text-[#111827]">Products Inventory</h1>
        <button
          onClick={onOpenAddProduct}
          className="w-10 h-10 rounded-full bg-[#1b5e39] text-white flex items-center justify-center hover:bg-[#164d2d] transition shadow-xs cursor-pointer"
          title="Add Product"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
        </button>
      </div>

      {/* 2. Search bar */}
      <div className="flex items-center h-12 border border-[#e2e8f0] rounded-[18px] px-3.5 bg-white shadow-xs focus-within:ring-2 focus-within:ring-[#1b5e39]">
        <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search products by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 text-xs text-[#111827] placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      {/* 3. Stats Card */}
      <div className="bg-white rounded-[22px] p-4 border border-slate-200/80 shadow-xs grid grid-cols-3 text-center divide-x divide-slate-100">
        <div>
          <div className="text-base font-extrabold text-[#111827]">{products.length}</div>
          <div className="text-[10px] text-slate-400 font-medium mt-0.5">Total Listed</div>
        </div>
        <div>
          <div className="text-base font-extrabold text-[#111827]">{inStockCount}</div>
          <div className="text-[10px] text-slate-400 font-medium mt-0.5">In Stock</div>
        </div>
        <div>
          <div className="text-base font-extrabold text-[#ea580c]">{outOfStockCount}</div>
          <div className="text-[10px] text-slate-400 font-medium mt-0.5">Out of Stock</div>
        </div>
      </div>

      {/* 4. Filter Pills */}
      <div className="flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
            filter === 'all'
              ? 'bg-[#1b5e39] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
          }`}
        >
          All Items ({products.length})
        </button>
        <button
          onClick={() => setFilter('out_of_stock')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
            filter === 'out_of_stock'
              ? 'bg-[#1b5e39] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
          }`}
        >
          Out of Stock ({outOfStockCount})
        </button>
      </div>

      {/* 5. Product Rows */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-20 bg-slate-200 rounded-[24px]" />
          <div className="h-20 bg-slate-200 rounded-[24px]" />
          <div className="h-20 bg-slate-200 rounded-[24px]" />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-[24px] p-8 text-center text-xs text-slate-400 border border-slate-200">
          No products found. Add your first item using the button below.
        </div>
      ) : (
        <div className="bg-white rounded-[24px] border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {filteredProducts.map((p) => {
            const inStock = p.stockStatus !== 'out_of_stock';
            const priceRs = Math.round(p.pricePaise / 100);
            const mrpRs = p.mrpPaise ? Math.round(p.mrpPaise / 100) : priceRs;
            const imgSrc = p.imageKeys?.[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&auto=format&fit=crop&q=80';

            return (
              <div key={p._id} className="p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0">
                    <img
                      src={imgSrc}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[#111827] truncate">{p.name}</h4>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                      <span>{p.unit}</span>
                      <span>•</span>
                      <span className="font-extrabold text-[#111827]">₹{priceRs}</span>
                      {mrpRs > priceRs && (
                        <span className="line-through text-slate-400 text-[10px]">₹{mrpRs}</span>
                      )}
                    </div>
                    <div
                      className={`text-[10px] font-bold mt-1 ${
                        inStock ? 'text-[#1b5e39]' : 'text-red-500'
                      }`}
                    >
                      {inStock ? '● In stock' : '○ Out of stock'}
                    </div>
                  </div>
                </div>

                {/* Actions: Toggle, Edit, Delete */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Stock Toggle */}
                  <button
                    type="button"
                    onClick={() => toggleStock(p)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                      inStock ? 'bg-[#1b5e39]' : 'bg-slate-300'
                    }`}
                    title="Toggle In Stock / Out of Stock"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        inStock ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>

                  {/* Edit Button */}
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(p)}
                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-[#e8f3ea] hover:text-[#1b5e39] text-slate-600 flex items-center justify-center transition cursor-pointer"
                    title="Edit Product"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={() => setDeletingProduct(p)}
                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-400 flex items-center justify-center transition cursor-pointer"
                    title="Delete Product"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Add Product Button */}
      <div className="fixed bottom-20 right-4 sm:right-auto sm:left-auto z-30">
        <button
          onClick={onOpenAddProduct}
          className="h-12 px-5 bg-[#1b5e39] hover:bg-[#164d2d] active:scale-95 text-white font-bold text-xs rounded-full shadow-lg transition flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add product</span>
        </button>
      </div>

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-[32px] sm:rounded-[32px] max-w-md w-full shadow-2xl p-6 relative animate-in fade-in slide-in-from-bottom-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#e8f3ea] text-[#1b5e39] flex items-center justify-center">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Edit Product</h3>
                  <p className="text-[11px] text-slate-500">Update item details, price & stock</p>
                </div>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editError && (
              <div className="mt-3 p-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-3.5 mt-4">
              <div>
                <label className="text-[11px] font-bold text-slate-700">Product Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Unit / Pack Size</label>
                  <input
                    type="text"
                    value={editUnit}
                    onChange={(e) => setEditUnit(e.target.value)}
                    placeholder="e.g. 500 g, 1 kg, 1 pc"
                    required
                    className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Stock Status</label>
                  <select
                    value={editStockStatus}
                    onChange={(e) => setEditStockStatus(e.target.value as any)}
                    className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none bg-white font-medium"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Selling Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editPriceRs}
                    onChange={(e) => setEditPriceRs(e.target.value)}
                    required
                    className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700">MRP (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editMrpRs}
                    onChange={(e) => setEditMrpRs(e.target.value)}
                    className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700">Image URL</label>
                <input
                  type="text"
                  value={editImage}
                  onChange={(e) => setEditImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex-1 py-2.5 rounded-xl bg-[#1b5e39] text-white text-xs font-bold hover:bg-[#164d2d] flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingEdit ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-sm w-full p-5 shadow-2xl space-y-3.5 border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Delete Product?</h3>
                <p className="text-[11px] text-slate-500">This item will be removed from your store catalog</p>
              </div>
            </div>

            <p className="text-xs text-slate-700 font-medium bg-slate-50 p-3 rounded-xl border border-slate-200/60">
              Are you sure you want to delete <span className="font-bold text-slate-900">"{deletingProduct.name}"</span>?
            </p>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs cursor-pointer shadow-md"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
