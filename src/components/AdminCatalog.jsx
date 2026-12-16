import { useCallback, useEffect, useRef, useState } from 'react';
import { Boxes, Check, Edit3, ImagePlus, Package, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { readJsonResponse } from '../data/readJsonResponse.js';

const fieldClass = 'mt-1 h-10 w-full rounded-lg border border-[#DDE5EA] bg-white px-3 text-sm text-[#29465C] outline-none focus:border-[#65A7A0] focus:ring-4 focus:ring-[#65A7A0]/10';
const primaryButtonClass = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#173C55] px-4 text-sm font-semibold text-white transition hover:bg-[#214D69] disabled:cursor-wait disabled:opacity-60';
const maxProductImageBytes = 1024 * 1024;
const allowedProductImageTypes = ['image/jpeg', 'image/png', 'image/webp'];

const readImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the image. Please choose another file.'));
    reader.readAsDataURL(file);
  });

async function requestApi(url, options = {}, onUnauthorized) {
  const response = await fetch(url, {
    cache: 'no-store',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  if (response.status === 401) {
    await onUnauthorized();
    throw new Error('Your admin session has expired. Please sign in again.');
  }
  const result = await readJsonResponse(response);
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.');
  return result;
}

function AdminCatalog({ section, admin, onLogout, preview = false }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadedKey, setLoadedKey] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [availabilityDrafts, setAvailabilityDrafts] = useState({});
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedCategoryImage, setUploadedCategoryImage] = useState(null);
  const productImageInputRef = useRef(null);
  const categoryImageInputRef = useRef(null);
  const canManage = admin.role !== 'staff';

  const loadData = useCallback(async (active = () => true) => {
    const [productResult, categoryResult] = await Promise.all([
      requestApi('/api/admin/store/products', {}, onLogout),
      requestApi('/api/admin/store/categories', {}, onLogout),
    ]);
    if (!active()) return;
    setProducts(productResult.items);
    setCategories(categoryResult.items);
    setAvailabilityDrafts(Object.fromEntries(
      productResult.items.map((product) => [product.id, product.isInStock !== false]),
    ));
  }, [onLogout]);

  const dataKey = section;
  const isLoading = !preview && loadedKey !== dataKey;

  useEffect(() => {
    if (preview) return undefined;
    let active = true;
    const fetchCatalog = async () => {
      try {
        await loadData(() => active);
      } catch (requestError) {
        console.error('Admin catalog could not be loaded.', requestError);
        if (active) setError(requestError.message || 'Could not load catalog data.');
      } finally {
        if (active) setLoadedKey(dataKey);
      }
    };
    fetchCatalog();
    return () => {
      active = false;
    };
  }, [dataKey, loadData, preview]);

  const visibleProducts = products
    .filter((product) => section !== 'new-arrivals' || product.isNewArrival === true)
    .filter((product) =>
      `${product.name} ${product.id} ${product.category} ${product.sku || ''}`
        .toLocaleLowerCase()
        .includes(search.trim().toLocaleLowerCase()),
    );
  const visibleCategories = categories.filter((category) =>
    `${category.title} ${category.id} ${category.subtitle || ''}`
      .toLocaleLowerCase()
      .includes(search.trim().toLocaleLowerCase()),
  );
  const title = section === 'categories'
    ? 'Gift categories'
    : section === 'inventory'
      ? 'Inventory'
      : section === 'new-arrivals'
        ? 'New Arrivals'
        : 'Products';

  const handleProductImageChange = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (!allowedProductImageTypes.includes(file.type)) {
      setError('Choose a JPG, PNG, or WebP image.');
      input.value = '';
      setUploadedImage(null);
      return;
    }
    if (file.size > maxProductImageBytes) {
      setError('Choose an image that is 1 MB or smaller.');
      input.value = '';
      setUploadedImage(null);
      return;
    }
    try {
      setError('');
      setUploadedImage({ name: file.name, data: await readImage(file) });
    } catch (imageError) {
      console.error('Product image could not be read.', imageError);
      setError(imageError.message || 'Could not read the selected image.');
      input.value = '';
      setUploadedImage(null);
    }
  };

  const handleCategoryImageChange = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (!allowedProductImageTypes.includes(file.type)) {
      setError('Choose a JPG, PNG, or WebP category image.');
      input.value = '';
      setUploadedCategoryImage(null);
      return;
    }
    if (file.size > maxProductImageBytes) {
      setError('Choose a category image that is 1 MB or smaller.');
      input.value = '';
      setUploadedCategoryImage(null);
      return;
    }
    try {
      setError('');
      setUploadedCategoryImage({ name: file.name, data: await readImage(file) });
    } catch (imageError) {
      console.error('Category image could not be read.', imageError);
      setError(imageError.message || 'Could not read the selected category image.');
      input.value = '';
      setUploadedCategoryImage(null);
    }
  };

  const submitProduct = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setNotice('');
    const formData = new FormData(event.currentTarget);
    const body = {
      name: String(formData.get('name') || '').trim(),
      category: String(formData.get('category') || '').trim(),
      categoryId: String(formData.get('categoryId') || '').trim(),
      catalog: editingProduct?.id
        ? String(formData.get('catalog') || editingProduct.catalog || 'collections')
        : 'newArrivals',
      isNewArrival: editingProduct?.id ? formData.get('isNewArrival') === 'on' : true,
      isBestSeller: formData.get('isBestSeller') === 'on',
      price: Number(formData.get('price')),
      description: String(formData.get('description') || '').trim(),
      sku: String(formData.get('sku') || '').trim(),
      trackInventory: false,
      isInStock: formData.get('isInStock') === 'in-stock',
    };

    try {
      const isEditingProduct = Boolean(editingProduct?.id);
      const path = isEditingProduct
        ? `/api/admin/store/products/${encodeURIComponent(editingProduct.id)}`
        : '/api/admin/store/products';
      const imageFile = formData.get('productImage');
      if (imageFile instanceof File && imageFile.size > 0) {
        if (!allowedProductImageTypes.includes(imageFile.type) || imageFile.size > maxProductImageBytes) {
          throw new Error('Choose a JPG, PNG, or WebP image that is 1 MB or smaller.');
        }
        body.image = await readImage(imageFile);
      }
      await requestApi(path, {
        method: isEditingProduct ? 'PATCH' : 'POST',
        body: JSON.stringify(body),
      }, onLogout);
      await loadData();
      setEditingProduct(null);
      setUploadedImage(null);
      setNotice(isEditingProduct
        ? 'Product changes saved.'
        : 'Product added to New Arrivals.');
    } catch (requestError) {
      console.error('Product could not be saved.', requestError);
      setError(requestError.message || 'Could not save product.');
    } finally {
      setIsSaving(false);
    }
  };

  const removeProduct = async (product) => {
    if (!window.confirm(`Remove "${product.name}" from the catalog?`)) return;
    setError('');
    setNotice('');
    try {
      await requestApi(`/api/admin/store/products/${encodeURIComponent(product.id)}`, { method: 'DELETE' }, onLogout);
      await loadData();
      setNotice('Product removed from the catalog.');
    } catch (requestError) {
      console.error('Product could not be removed.', requestError);
      setError(requestError.message || 'Could not remove product.');
    }
  };

  const saveAvailability = async (product) => {
    const isInStock = availabilityDrafts[product.id] ?? (product.isInStock !== false);
    setError('');
    setNotice('');
    try {
      await requestApi(`/api/admin/store/products/${encodeURIComponent(product.id)}/inventory`, {
        method: 'PATCH',
        body: JSON.stringify({ isInStock }),
      }, onLogout);
      await loadData();
      setNotice(`Availability updated for ${product.name}.`);
    } catch (requestError) {
      console.error('Product availability could not be updated.', requestError);
      setError(requestError.message || 'Could not update availability.');
    }
  };

  const submitCategory = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setNotice('');
    const formData = new FormData(event.currentTarget);
    const body = {
      title: String(formData.get('title') || '').trim(),
      subtitle: String(formData.get('subtitle') || '').trim(),
      image: uploadedCategoryImage?.data || editingCategory?.image || '',
    };
    try {
      const isEditingCategory = Boolean(editingCategory?.id);
      const path = isEditingCategory
        ? `/api/admin/store/categories/${encodeURIComponent(editingCategory.id)}`
        : '/api/admin/store/categories';
      await requestApi(path, {
        method: isEditingCategory ? 'PATCH' : 'POST',
        body: JSON.stringify(body),
      }, onLogout);
      await loadData();
      setEditingCategory(null);
      setUploadedCategoryImage(null);
      setNotice(isEditingCategory ? 'Category changes saved.' : 'Category added.');
    } catch (requestError) {
      console.error('Category could not be saved.', requestError);
      setError(requestError.message || 'Could not save category.');
    } finally {
      setIsSaving(false);
    }
  };

  const removeCategory = async (category) => {
    if (!window.confirm(`Remove "${category.title}" from the catalog?`)) return;
    setError('');
    setNotice('');
    try {
      await requestApi(`/api/admin/store/categories/${encodeURIComponent(category.id)}`, { method: 'DELETE' }, onLogout);
      await loadData();
      setNotice('Category removed from the catalog.');
    } catch (requestError) {
      console.error('Category could not be removed.', requestError);
      setError(requestError.message || 'Could not remove category.');
    }
  };

  if (preview) {
    return (
      <section className="mt-8 rounded-2xl border border-[#E8D9C9] bg-[#FBF6F0] p-6 text-sm text-[#795A3F]">
        The catalog tools are not connected in preview mode. Sign in to manage live products and categories.
      </section>
    );
  }

  return (
    <section id={section} className="mt-8 scroll-mt-24" aria-labelledby="catalog-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="catalog-title" className="text-xl font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-[#7B8C99]">
            {section === 'inventory'
              ? 'Set stock quantities and see which products are in or out of stock.'
              : section === 'categories'
                ? 'Organize the categories shown in your catalog.'
                : section === 'new-arrivals'
                  ? 'Review and edit products featured in the New Arrivals section.'
                  : 'Our Collections stays at its original 12 products. New products are added to New Arrivals.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isLoading && <RefreshCw size={16} className="animate-spin text-[#20837D]" aria-label="Loading" />}
          {(section === 'products' || section === 'new-arrivals') && canManage && (
            <button
              type="button"
              onClick={() => {
                setEditingProduct({});
                setUploadedImage(null);
                setError('');
              }}
              className={primaryButtonClass}
            >
              <Plus size={16} />
              Add product
            </button>
          )}
          {section === 'categories' && canManage && (
            <button type="button" onClick={() => {
              setEditingCategory({});
              setUploadedCategoryImage(null);
              setError('');
            }} className={primaryButtonClass}>
              <Plus size={16} />
              Add category
            </button>
          )}
        </div>
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {!canManage && (
        <p className="mb-4 rounded-xl border border-[#E2E9ED] bg-white px-4 py-3 text-sm text-[#718293]">
          Your staff role can view catalog data but cannot change it.
        </p>
      )}

      {(editingProduct || editingCategory) && canManage && (
        <form
          onSubmit={section === 'categories' ? submitCategory : submitProduct}
          className="mb-5 rounded-2xl border border-[#DDE8EB] bg-white p-5 shadow-[0_8px_24px_rgba(27,55,75,0.04)]"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-semibold">
              {section === 'categories'
                ? (editingCategory?.id ? 'Edit category' : 'Add category')
                : (editingProduct?.id ? 'Edit product' : 'Add product')}
            </h3>
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setEditingCategory(null);
                setUploadedImage(null);
                setUploadedCategoryImage(null);
              }}
              className="text-sm text-[#718293] hover:text-[#173C55]"
            >
              Cancel
            </button>
          </div>
          {section === 'categories' ? (
            <div className="grid gap-4 md:grid-cols-3">
              <label className="text-xs font-semibold text-[#526777]">
                Category name
                <input name="title" defaultValue={editingCategory?.title || ''} required minLength="2" maxLength="100" className={fieldClass} />
              </label>
              <label className="text-xs font-semibold text-[#526777]">
                Subtitle
                <input name="subtitle" defaultValue={editingCategory?.subtitle || ''} maxLength="240" className={fieldClass} />
              </label>
              <div className="flex items-center gap-4 rounded-xl border border-dashed border-[#CAD9DF] bg-[#FAFCFC] p-3 md:col-span-1">
                <img
                  src={uploadedCategoryImage?.data || editingCategory?.image || '/gift-box-3d.png'}
                  alt={editingCategory?.title || 'Category image preview'}
                  className="h-16 w-16 rounded-lg border border-[#E2E9ED] bg-white object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#29465C]">Category image</p>
                  <p className="mt-1 text-xs text-[#718293]">JPG, PNG, or WebP up to 1 MB.</p>
                  {uploadedCategoryImage && <p className="mt-1 truncate text-xs text-[#20837D]">{uploadedCategoryImage.name}</p>}
                  <input
                    ref={categoryImageInputRef}
                    name="categoryImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCategoryImageChange}
                    aria-label="Upload category image"
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => categoryImageInputRef.current?.click()}
                    className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-[#DDE5EA] bg-white px-3 text-xs font-semibold text-[#526777] hover:bg-[#F2F7F7]"
                  >
                    <ImagePlus size={15} />
                    {uploadedCategoryImage || editingCategory?.image ? 'Change image' : 'Upload image'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              <label className="text-xs font-semibold text-[#526777]">
                Product name
                <input name="name" defaultValue={editingProduct?.name || ''} required minLength="2" maxLength="160" className={fieldClass} />
              </label>
              <label className="text-xs font-semibold text-[#526777]">
                Category
                <input name="category" defaultValue={editingProduct?.category || ''} required minLength="2" maxLength="80" list="catalog-category-options" className={fieldClass} />
                <datalist id="catalog-category-options">
                  {categories.map((category) => <option key={category.id} value={category.title} />)}
                </datalist>
              </label>
              <label className="text-xs font-semibold text-[#526777]">
                Category ID (optional)
                <input name="categoryId" defaultValue={editingProduct?.categoryId || ''} maxLength="80" list="catalog-category-id-options" className={fieldClass} />
                <datalist id="catalog-category-id-options">
                  {categories.map((category) => <option key={category.id} value={category.id} />)}
                </datalist>
              </label>
              {editingProduct?.id && (
                <label className="text-xs font-semibold text-[#526777]">
                  Store section
                  <select name="catalog" defaultValue={editingProduct.catalog || 'collections'} className={fieldClass}>
                    <option value="collections">Collections</option>
                    <option value="newArrivals">New Arrivals</option>
                    <option value="featured">Featured gifts</option>
                    <option value="personalized">Personalized gifts</option>
                  </select>
                </label>
              )}
              <label className="text-xs font-semibold text-[#526777]">
                Price (INR)
                <input name="price" type="number" min="0" max="10000000" step="0.01" defaultValue={editingProduct?.price ?? ''} required className={fieldClass} />
              </label>
              <label className="text-xs font-semibold text-[#526777]">
                SKU / product code (optional)
                <input name="sku" defaultValue={editingProduct?.sku || ''} maxLength="80" className={fieldClass} />
                <span className="mt-1 block font-normal text-[#8795A0]">Internal product code. Leave blank if you do not use one.</span>
              </label>
              <label className="text-xs font-semibold text-[#526777]">
                Description
                <input name="description" defaultValue={editingProduct?.description || ''} maxLength="4000" className={fieldClass} />
              </label>
              <label className="text-xs font-semibold text-[#526777]">
                Availability
                <select
                  name="isInStock"
                  defaultValue={editingProduct?.isInStock === false ? 'out-of-stock' : 'in-stock'}
                  className={fieldClass}
                >
                  <option value="in-stock">In stock</option>
                  <option value="out-of-stock">Out of stock</option>
                </select>
              </label>
              <div className="flex items-center gap-4 rounded-xl border border-dashed border-[#CAD9DF] bg-[#FAFCFC] p-4 md:col-span-3">
                <img
                  src={uploadedImage?.data || editingProduct?.image || '/gift-box-3d.png'}
                  alt={editingProduct?.name || 'Product image preview'}
                  className="h-20 w-20 rounded-lg border border-[#E2E9ED] bg-white object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#29465C]">Product image</p>
                  <p className="mt-1 text-xs text-[#718293]">
                    JPG, PNG, or WebP up to 1 MB. It will be saved with this product and used wherever the product is shown.
                  </p>
                  {uploadedImage && <p className="mt-1 truncate text-xs text-[#20837D]">{uploadedImage.name}</p>}
                  {!uploadedImage && !editingProduct?.image && (
                    <p className="mt-1 text-xs text-[#8795A0]">A gift-box image is used if you skip the upload.</p>
                  )}
                  <input
                    ref={productImageInputRef}
                    name="productImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleProductImageChange}
                    aria-label="Upload product image"
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => productImageInputRef.current?.click()}
                    className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-[#DDE5EA] bg-white px-3 text-xs font-semibold text-[#526777] hover:bg-[#F2F7F7]"
                  >
                    <ImagePlus size={15} />
                    {uploadedImage || editingProduct?.image ? 'Change image' : 'Upload image'}
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 self-end pb-3 md:col-span-3">
                {editingProduct?.id ? (
                  <label className="flex items-center gap-2 text-xs font-medium text-[#526777]">
                    <input
                      name="isNewArrival"
                      type="checkbox"
                      defaultChecked={editingProduct.isNewArrival === true}
                      className="accent-[#20837D]"
                    />
                    Show in New Arrivals
                  </label>
                ) : (
                  <p className="text-xs font-medium text-[#20837D]">
                    New products are automatically shown in New Arrivals.
                  </p>
                )}
                <label className="flex items-center gap-2 text-xs font-medium text-[#526777]">
                  <input
                    name="isBestSeller"
                    type="checkbox"
                    defaultChecked={editingProduct?.isBestSeller === true}
                    className="accent-[#20837D]"
                  />
                  Show in Best Sellers
                </label>
                {!editingProduct?.id && (
                  <p className="text-xs text-[#8795A0]">A gift-box image is used by default.</p>
                )}
              </div>
            </div>
          )}
          <div className="mt-5 flex justify-end">
            <button type="submit" disabled={isSaving} className={primaryButtonClass}>
              <Check size={16} />
              {isSaving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      )}

      {(section === 'products' || section === 'new-arrivals' || section === 'categories') && (
        <label className="relative mb-4 block max-w-sm">
          <span className="sr-only">Search {title.toLowerCase()}</span>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91A0AB]" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${title.toLowerCase()}...`} className={`${fieldClass} mt-0 pl-9`} />
        </label>
      )}

      {(section === 'products' || section === 'new-arrivals') && (
        <div className="overflow-hidden rounded-2xl border border-[#E2E9ED] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-[#F8FAFB] text-xs uppercase tracking-wide text-[#718293]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF0F2]">
                {visibleProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#29465C]">{product.name}</p>
                      <p className="mt-1 text-xs text-[#8795A0]">{product.sku || product.id}</p>
                    </td>
                    <td className="px-4 py-3 text-[#526777]">{product.category}</td>
                    <td className="px-4 py-3 text-[#526777]">₹{Number(product.price).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        product.isInStock === false
                          ? 'bg-red-50 text-red-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {product.isInStock === false ? 'Out of stock' : 'In stock'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {canManage ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(product);
                              setUploadedImage(null);
                              setError('');
                            }}
                            aria-label={`Edit ${product.name}`}
                            className="rounded-lg p-2 text-[#526777] hover:bg-[#F2F7F7] hover:text-[#167A75]"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button type="button" onClick={() => removeProduct(product)} aria-label={`Remove ${product.name}`} className="rounded-lg p-2 text-[#526777] hover:bg-red-50 hover:text-red-700">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ) : '—'}
                    </td>
                  </tr>
                ))}
                {!isLoading && visibleProducts.length === 0 && (
                  <tr><td colSpan="5" className="px-4 py-12 text-center text-sm text-[#8795A0]">
                    {section === 'new-arrivals'
                      ? 'No New Arrivals yet. Add a product to feature it here.'
                      : 'No products match this search.'}
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="border-t border-[#EDF0F2] px-4 py-3 text-xs text-[#7B8C99]">{visibleProducts.length} products</p>
        </div>
      )}

      {section === 'inventory' && (
        <div className="overflow-hidden rounded-2xl border border-[#E2E9ED] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-[#F8FAFB] text-xs uppercase tracking-wide text-[#718293]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Stock status</th>
                  <th className="px-4 py-3">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF0F2]">
                {products.map((product) => {
                  const isInStock = availabilityDrafts[product.id] ?? (product.isInStock !== false);
                  return (
                    <tr key={product.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#29465C]">{product.name}</p>
                        <p className="mt-1 text-xs text-[#8795A0]">{product.sku || product.id}</p>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`${product.name} stock status`}
                          value={isInStock ? 'in-stock' : 'out-of-stock'}
                          disabled={!canManage}
                          onChange={(event) => setAvailabilityDrafts((current) => ({
                            ...current,
                            [product.id]: event.target.value === 'in-stock',
                          }))}
                          className={fieldClass}
                        >
                          <option value="in-stock">In stock</option>
                          <option value="out-of-stock">Out of stock</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        {canManage ? (
                          <button type="button" onClick={() => saveAvailability(product)} className="rounded-lg border border-[#DDE5EA] p-2 text-[#526777] hover:bg-[#F2F7F7] hover:text-[#167A75]" aria-label={`Save availability for ${product.name}`}>
                            <Boxes size={16} />
                          </button>
                        ) : '—'}
                      </td>
                    </tr>
                  );
                })}
                {!isLoading && products.length === 0 && (
                  <tr><td colSpan="3" className="px-4 py-12 text-center text-sm text-[#8795A0]">No products available for inventory.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'categories' && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleCategories.map((category) => (
            <article key={category.id} className="rounded-2xl border border-[#E2E9ED] bg-white p-4">
              <div className="flex items-start gap-3">
                {category.image && <img src={category.image} alt="" className="h-14 w-14 rounded-xl bg-[#F3F6F7] object-cover" />}
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-[#29465C]">{category.title}</h3>
                  <p className="mt-1 text-xs text-[#8795A0]">{category.subtitle || category.id}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#EDF0F2] pt-3">
                <span className="text-xs text-[#8795A0]">{category.id}</span>
                {canManage ? (
                  <div className="flex gap-1">
                    <button type="button" onClick={() => {
                      setEditingCategory(category);
                      setUploadedCategoryImage(null);
                      setError('');
                    }} aria-label={`Edit ${category.title}`} className="rounded-lg p-2 text-[#526777] hover:bg-[#F2F7F7] hover:text-[#167A75]">
                      <Edit3 size={16} />
                    </button>
                    <button type="button" onClick={() => removeCategory(category)} aria-label={`Remove ${category.title}`} className="rounded-lg p-2 text-[#526777] hover:bg-red-50 hover:text-red-700">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : <Package size={16} className="text-[#AAB6BF]" />}
              </div>
            </article>
          ))}
          {!isLoading && visibleCategories.length === 0 && (
            <p className="col-span-full rounded-xl border border-dashed border-[#DDE6EB] bg-white px-4 py-12 text-center text-sm text-[#8795A0]">No categories match this search.</p>
          )}
        </div>
      )}
    </section>
  );
}

export default AdminCatalog;
