import { useEffect, useState, useCallback, useRef } from 'react';
import { Plus, Search, Pencil, Trash2, X, ChevronDown, ChevronUp, Package } from 'lucide-react';
import { productApi, categoryApi } from '../../lib/productApi';
import { useToast } from '../../components/ui/Toast';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import type { Product, ProductVariant, Category } from '../../types';

// ── Types ─────────────────────────────────────────────────────────────────────

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  original_price: string;
  category_id: string;
  gender: string;
  is_featured: boolean;
  is_available: boolean;
}

interface VariantFormData {
  size: string;
  color: string;
  sku: string;
  stock_quantity: string;
}

const EMPTY_PRODUCT: ProductFormData = {
  name: '',
  description: '',
  price: '',
  original_price: '',
  category_id: '',
  gender: 'unisex',
  is_featured: false,
  is_available: true,
};

const EMPTY_VARIANT: VariantFormData = {
  size: '',
  color: '',
  sku: '',
  stock_quantity: '0',
};

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];
const GENDERS = ['men', 'women', 'unisex'];

// ── Component ─────────────────────────────────────────────────────────────────

export default function AdminProducts() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Modal states
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState<ProductFormData>(EMPTY_PRODUCT);
  const [productImages, setProductImages] = useState<File[]>([]);
  const [savingProduct, setSavingProduct] = useState(false);

  // Variants panel
  const [variantProductId, setVariantProductId] = useState<string | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [variantForm, setVariantForm] = useState<VariantFormData>(EMPTY_VARIANT);
  const [savingVariant, setSavingVariant] = useState(false);
  const [loadingVariants, setLoadingVariants] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.title = 'Manage Products — UrbanStyle Admin';
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prods, cats] = await Promise.all([
        productApi.getAllAdmin({ search: search || undefined }),
        categoryApi.getAll(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Product CRUD ──────────────────────────────────────────────────────────

  const openAddModal = () => {
    setEditingProduct(null);
    setProductForm(EMPTY_PRODUCT);
    setProductImages([]);
    setShowProductModal(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      original_price: product.original_price ? String(product.original_price) : '',
      category_id: product.category_id ?? '',
      gender: product.gender ?? 'unisex',
      is_featured: product.is_featured,
      is_available: product.is_available,
    });
    setProductImages([]);
    setShowProductModal(true);
  };

  const handleSaveProduct = async () => {
    if (!productForm.name.trim()) {
      showToast('Product name is required', 'error');
      return;
    }
    if (!productForm.price || isNaN(Number(productForm.price))) {
      showToast('Valid price is required', 'error');
      return;
    }

    setSavingProduct(true);
    try {
      const fd = new FormData();
      fd.append('name', productForm.name.trim());
      fd.append('description', productForm.description.trim());
      fd.append('price', productForm.price);
      if (productForm.original_price) fd.append('original_price', productForm.original_price);
      if (productForm.category_id) fd.append('category_id', productForm.category_id);
      fd.append('gender', productForm.gender);
      fd.append('is_featured', String(productForm.is_featured));
      fd.append('is_available', String(productForm.is_available));
      productImages.forEach((file) => fd.append('images', file));

      if (editingProduct) {
        await productApi.update(editingProduct.id, fd);
        showToast('Product updated', 'success');
      } else {
        await productApi.create(fd);
        showToast('Product created', 'success');
      }
      setShowProductModal(false);
      fetchData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await productApi.delete(deleteTarget.id);
      showToast('Product deleted', 'success');
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  // ── Variants ──────────────────────────────────────────────────────────────

  const toggleVariants = async (productId: string) => {
    if (variantProductId === productId) {
      setVariantProductId(null);
      return;
    }
    setVariantProductId(productId);
    setLoadingVariants(true);
    try {
      const data = await productApi.getVariants(productId);
      setVariants(data);
    } catch {
      showToast('Failed to load variants', 'error');
    } finally {
      setLoadingVariants(false);
    }
  };

  const handleAddVariant = async (productId: string) => {
    if (!variantForm.size.trim() && !variantForm.color.trim()) {
      showToast('Size or color is required', 'error');
      return;
    }
    setSavingVariant(true);
    try {
      await productApi.createVariant(productId, {
        size: variantForm.size.trim(),
        color: variantForm.color.trim(),
        sku: variantForm.sku.trim() || undefined,
        stock_quantity: parseInt(variantForm.stock_quantity) || 0,
      });
      showToast('Variant added', 'success');
      setVariantForm(EMPTY_VARIANT);
      const updated = await productApi.getVariants(productId);
      setVariants(updated);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to add variant', 'error');
    } finally {
      setSavingVariant(false);
    }
  };

  const handleDeleteVariant = async (productId: string, variantId: string) => {
    try {
      await productApi.deleteVariant(productId, variantId);
      setVariants((prev) => prev.filter((v) => v.id !== variantId));
      showToast('Variant deleted', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete variant', 'error');
    }
  };

  const handleUpdateVariantStock = async (productId: string, variantId: string, stock: number) => {
    try {
      await productApi.updateVariant(productId, variantId, { stock_quantity: stock });
      setVariants((prev) =>
        prev.map((v) => (v.id === variantId ? { ...v, stock_quantity: stock } : v))
      );
    } catch {
      showToast('Failed to update stock', 'error');
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-dark-50">Products</h1>
          <p className="text-dark-500 text-sm mt-1">{products.length} products</p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-dark-900 font-semibold px-4 py-2.5 rounded-lg text-sm transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-600" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full bg-dark-950 border border-dark-800 focus:border-accent/40 rounded-lg pl-9 pr-4 py-2.5 text-sm text-dark-50 placeholder:text-dark-600 outline-none transition-colors"
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : error ? (
        <ErrorState title="Failed to load products" message={error} onRetry={fetchData} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products yet"
          message="Add your first product to start selling."
          action={
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-dark-900 font-semibold px-4 py-2.5 rounded-lg text-sm transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          }
        />
      ) : (
        <div className="bg-dark-950 border border-dark-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="border-b border-dark-800">
                  {['Product', 'Category', 'Gender', 'Price', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-dark-600 text-xs tracking-widest uppercase font-medium px-4 sm:px-5 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <>
                    <tr key={product.id} className="border-b border-dark-900 hover:bg-dark-900/40 transition-colors">
                      <td className="px-4 sm:px-5 py-3.5">
                        <div className="text-dark-100 font-medium">{product.name}</div>
                        <div className="text-dark-600 text-xs mt-0.5 line-clamp-1 max-w-[200px]">
                          {product.description}
                        </div>
                      </td>
                      <td className="px-4 sm:px-5 py-3.5 text-dark-400 text-sm">
                        {product.category?.name ?? '—'}
                      </td>
                      <td className="px-4 sm:px-5 py-3.5">
                        <span className="text-dark-400 text-sm capitalize">{product.gender ?? '—'}</span>
                      </td>
                      <td className="px-4 sm:px-5 py-3.5">
                        <div className="text-accent font-semibold text-sm">${product.price.toFixed(2)}</div>
                        {product.original_price && product.original_price > product.price && (
                          <div className="text-dark-700 text-xs line-through">${product.original_price.toFixed(2)}</div>
                        )}
                      </td>
                      <td className="px-4 sm:px-5 py-3.5">
                        <div className="flex flex-col gap-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium w-fit ${product.is_available ? 'bg-emerald-500/10 text-emerald-400' : 'bg-dark-800 text-dark-500'}`}>
                            {product.is_available ? 'Available' : 'Hidden'}
                          </span>
                          {product.is_featured && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-accent/10 text-accent w-fit">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 sm:px-5 py-3.5">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => toggleVariants(product.id)}
                            title="Manage variants"
                            className="p-1.5 text-dark-600 hover:text-blue-400 hover:bg-blue-400/5 rounded-lg transition-colors"
                          >
                            {variantProductId === product.id ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => openEditModal(product)}
                            title="Edit product"
                            className="p-1.5 text-dark-600 hover:text-accent hover:bg-accent/5 rounded-lg transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(product)}
                            title="Delete product"
                            className="p-1.5 text-dark-600 hover:text-red-400 hover:bg-red-400/5 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Variants panel */}
                    {variantProductId === product.id && (
                      <tr key={`${product.id}-variants`} className="bg-dark-900/60">
                        <td colSpan={6} className="px-4 sm:px-6 py-5">
                          <div className="text-dark-400 text-xs tracking-widest uppercase font-medium mb-4">
                            Variants — {product.name}
                          </div>

                          {loadingVariants ? (
                            <Spinner size="sm" />
                          ) : (
                            <>
                              {/* Existing variants */}
                              {variants.length > 0 && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-5">
                                  {variants.map((v) => (
                                    <div
                                      key={v.id}
                                      className="flex items-center justify-between bg-dark-950 border border-dark-800 rounded-lg px-3 py-2.5"
                                    >
                                      <div>
                                        <div className="text-dark-200 text-sm font-medium">
                                          {[v.size, v.color].filter(Boolean).join(' / ')}
                                        </div>
                                        {v.sku && (
                                          <div className="text-dark-600 text-xs font-mono mt-0.5">{v.sku}</div>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <input
                                          type="number"
                                          min="0"
                                          value={v.stock_quantity}
                                          onChange={(e) =>
                                            handleUpdateVariantStock(product.id, v.id, parseInt(e.target.value) || 0)
                                          }
                                          className="w-16 text-center bg-dark-800 border border-dark-700 rounded-lg py-1 text-dark-100 text-xs focus:outline-none focus:border-accent"
                                        />
                                        <button
                                          onClick={() => handleDeleteVariant(product.id, v.id)}
                                          className="p-1 text-dark-700 hover:text-red-400 transition-colors"
                                        >
                                          <X className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Add variant form */}
                              <div className="bg-dark-950 border border-dark-800 rounded-xl p-4">
                                <div className="text-dark-500 text-xs font-medium mb-3">Add New Variant</div>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                  <div>
                                    <label className="text-dark-600 text-xs mb-1 block">Size</label>
                                    <select
                                      value={variantForm.size}
                                      onChange={(e) => setVariantForm({ ...variantForm, size: e.target.value })}
                                      className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-dark-100 text-sm focus:outline-none focus:border-accent"
                                    >
                                      <option value="">— Select —</option>
                                      {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="text-dark-600 text-xs mb-1 block">Color</label>
                                    <input
                                      type="text"
                                      placeholder="e.g. Black"
                                      value={variantForm.color}
                                      onChange={(e) => setVariantForm({ ...variantForm, color: e.target.value })}
                                      className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-dark-100 text-sm focus:outline-none focus:border-accent"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-dark-600 text-xs mb-1 block">SKU (optional)</label>
                                    <input
                                      type="text"
                                      placeholder="SKU-001"
                                      value={variantForm.sku}
                                      onChange={(e) => setVariantForm({ ...variantForm, sku: e.target.value })}
                                      className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-dark-100 text-sm focus:outline-none focus:border-accent"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-dark-600 text-xs mb-1 block">Stock</label>
                                    <input
                                      type="number"
                                      min="0"
                                      placeholder="0"
                                      value={variantForm.stock_quantity}
                                      onChange={(e) => setVariantForm({ ...variantForm, stock_quantity: e.target.value })}
                                      className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-dark-100 text-sm focus:outline-none focus:border-accent"
                                    />
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleAddVariant(product.id)}
                                  disabled={savingVariant}
                                  className="mt-3 inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-dark-900 font-semibold px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
                                >
                                  {savingVariant ? <Spinner size="sm" /> : <Plus className="w-4 h-4" />}
                                  Add Variant
                                </button>
                              </div>
                            </>
                          )}
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => !savingProduct && setShowProductModal(false)}
          />
          <div className="relative bg-dark-950 border border-dark-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-800 sticky top-0 bg-dark-950">
              <h2 className="font-display text-xl text-dark-50">
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h2>
              <button
                onClick={() => !savingProduct && setShowProductModal(false)}
                className="p-1.5 text-dark-600 hover:text-dark-50 hover:bg-dark-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Name */}
              <div>
                <label className="block text-dark-200 text-sm font-medium mb-2">
                  Product Name <span className="text-accent">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Classic Linen Shirt"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-dark-100 text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-dark-200 text-sm font-medium mb-2">Description</label>
                <textarea
                  placeholder="Describe the product..."
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  rows={3}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-dark-100 text-sm focus:outline-none focus:border-accent transition-colors resize-none"
                />
              </div>

              {/* Price row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-dark-200 text-sm font-medium mb-2">
                    Price ($) <span className="text-accent">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="49.99"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-dark-100 text-sm focus:outline-none focus:border-accent transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-dark-200 text-sm font-medium mb-2">
                    Original Price ($) <span className="text-dark-600 font-normal">optional</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="69.99"
                    value={productForm.original_price}
                    onChange={(e) => setProductForm({ ...productForm, original_price: e.target.value })}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-dark-100 text-sm focus:outline-none focus:border-accent transition-colors"
                  />
                </div>
              </div>

              {/* Category & Gender */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-dark-200 text-sm font-medium mb-2">Category</label>
                  <select
                    value={productForm.category_id}
                    onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-dark-100 text-sm focus:outline-none focus:border-accent transition-colors"
                  >
                    <option value="">— None —</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-dark-200 text-sm font-medium mb-2">Gender</label>
                  <select
                    value={productForm.gender}
                    onChange={(e) => setProductForm({ ...productForm, gender: e.target.value })}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-dark-100 text-sm focus:outline-none focus:border-accent transition-colors"
                  >
                    {GENDERS.map((g) => (
                      <option key={g} value={g} className="capitalize">{g.charAt(0).toUpperCase() + g.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Flags */}
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.is_featured}
                    onChange={(e) => setProductForm({ ...productForm, is_featured: e.target.checked })}
                    className="w-4 h-4 text-accent rounded border-dark-700 focus:ring-accent focus:ring-offset-dark-950"
                  />
                  <span className="text-dark-200 text-sm">Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.is_available}
                    onChange={(e) => setProductForm({ ...productForm, is_available: e.target.checked })}
                    className="w-4 h-4 text-accent rounded border-dark-700 focus:ring-accent focus:ring-offset-dark-950"
                  />
                  <span className="text-dark-200 text-sm">Available (visible in shop)</span>
                </label>
              </div>

              {/* Images */}
              <div>
                <label className="block text-dark-200 text-sm font-medium mb-2">
                  Images {editingProduct ? '(optional — replaces existing)' : ''}
                </label>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setProductImages(Array.from(e.target.files ?? []))}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-dark-700 hover:border-accent/40 rounded-xl py-6 text-dark-500 hover:text-dark-300 transition-colors text-sm"
                >
                  {productImages.length > 0
                    ? `${productImages.length} file(s) selected`
                    : 'Click to select images'}
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 border-t border-dark-800">
              <button
                onClick={() => !savingProduct && setShowProductModal(false)}
                disabled={savingProduct}
                className="px-5 py-2.5 border border-dark-700 text-dark-300 rounded-lg text-sm hover:border-dark-600 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProduct}
                disabled={savingProduct}
                className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-dark-900 font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50"
              >
                {savingProduct ? <Spinner size="sm" /> : null}
                {editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        isLoading={deleting}
        onConfirm={handleDeleteProduct}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
