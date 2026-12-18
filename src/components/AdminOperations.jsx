import { useCallback, useEffect, useState } from 'react';
import { Check, Download, Edit3, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { readJsonResponse } from '../data/readJsonResponse.js';

const fieldClass = 'mt-1 h-10 w-full rounded-lg border border-[#DDE5EA] bg-white px-3 text-sm text-[#29465C] outline-none focus:border-[#65A7A0] focus:ring-4 focus:ring-[#65A7A0]/10';
const buttonClass = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#173C55] px-4 text-sm font-semibold text-white transition hover:bg-[#214D69] disabled:cursor-wait disabled:opacity-60';
const personalizationImageExtension = (image) => {
  const match = typeof image === 'string' && /^data:image\/(jpeg|png|webp);base64,/i.exec(image);
  if (!match) return '';
  return match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
};
const orderNextStatuses = {
  pending_payment: ['cancelled'],
  placed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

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

function AdminOperations({ section, admin, onLogout }) {
  const [items, setItems] = useState([]);
  const [settings, setSettings] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [reviewStatus, setReviewStatus] = useState('pending');
  const [loadingKey, setLoadingKey] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const canManage = admin.role !== 'staff';
  const isRestrictedAdminUsers = section === 'admin-users' && admin.role !== 'super_admin';
  const requestKey = `${section}:${page}:${search}:${reviewStatus}`;
  const isLoading = !isRestrictedAdminUsers && loadingKey !== requestKey;

  const loadData = useCallback(async (active = () => true) => {
    const query = new URLSearchParams({ page: String(page), search });
    const url = section === 'orders' || section === 'customers'
      ? `/api/admin/commerce/${section}?${query.toString()}`
      : section === 'discounts'
        ? '/api/admin/commerce/discounts'
        : section === 'reviews'
          ? `/api/admin/commerce/reviews?status=${reviewStatus}`
          : section === 'store-settings'
            ? '/api/admin/commerce/settings'
            : '/api/admin/users';
    const result = await requestApi(url, {}, onLogout);
    if (!active()) return;
    if (section === 'store-settings') setSettings(result.settings);
    else {
      setItems(result.items || []);
      setPages(Math.max(result.pages || 1, 1));
    }
  }, [onLogout, page, reviewStatus, search, section]);

  useEffect(() => {
    if (isRestrictedAdminUsers) return undefined;
    let active = true;
    const load = async () => {
      try {
        await loadData(() => active);
        if (active) setError('');
      } catch (requestError) {
        console.error(`${section} admin data could not be loaded.`, requestError);
        if (active) setError(requestError.message || `Could not load ${section}.`);
      } finally {
        if (active) setLoadingKey(requestKey);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [isRestrictedAdminUsers, loadData, requestKey, section]);

  useEffect(() => {
    if (section !== 'customers') return undefined;
    let active = true;
    const refreshCustomers = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        await loadData(() => active);
        if (active) setError('');
      } catch (requestError) {
        console.error('Customer records could not be refreshed.', requestError);
        if (active) setError(requestError.message || 'Could not load customers.');
      }
    };
    window.addEventListener('focus', refreshCustomers);
    document.addEventListener('visibilitychange', refreshCustomers);
    return () => {
      active = false;
      window.removeEventListener('focus', refreshCustomers);
      document.removeEventListener('visibilitychange', refreshCustomers);
    };
  }, [loadData, section]);

  const refresh = async () => {
    await loadData();
  };

  const saveJson = async (url, method, body, successMessage) => {
    setIsSaving(true);
    setError('');
    setNotice('');
    try {
      await requestApi(url, { method, body: JSON.stringify(body) }, onLogout);
      setEditing(null);
      await refresh();
      setNotice(successMessage);
      return true;
    } catch (requestError) {
      console.error(`${section} update failed.`, requestError);
      setError(requestError.message || 'The change could not be saved.');
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const submitDiscount = async (event) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const body = {
      code: String(values.get('code') || '').trim().toUpperCase(),
      type: values.get('type'),
      value: Number(values.get('value')),
      minimumSubtotal: Number(values.get('minimumSubtotal') || 0),
      maxRedemptions: String(values.get('maxRedemptions') || '').trim()
        ? Number(values.get('maxRedemptions'))
        : null,
      startsAt: String(values.get('startsAt') || '') || null,
      expiresAt: String(values.get('expiresAt') || '') || null,
      isActive: editing?.isActive ?? true,
    };
    await saveJson(
      editing?._id ? `/api/admin/commerce/discounts/${editing._id}` : '/api/admin/commerce/discounts',
      editing?._id ? 'PATCH' : 'POST',
      body,
      editing?._id ? 'Discount changes saved.' : 'Discount created.',
    );
  };

  const submitSettings = async (event) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    await saveJson('/api/admin/commerce/settings', 'PATCH', {
      storeName: values.get('storeName'),
      contactEmail: values.get('contactEmail'),
      contactPhone: values.get('contactPhone'),
      address: values.get('address'),
      workingHours: values.get('workingHours'),
      shippingFee: Number(values.get('shippingFee') || 0),
      freeShippingThreshold: Number(values.get('freeShippingThreshold') || 0),
      allowCashOnDelivery: values.get('allowCashOnDelivery') === 'on',
      allowRazorpay: values.get('allowRazorpay') === 'on',
    }, 'Store settings saved.');
  };

  const submitAdminUser = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(event.currentTarget);
    const saved = await saveJson('/api/admin/users', 'POST', {
      name: values.get('name'),
      email: values.get('email'),
      password: values.get('password'),
      role: values.get('role'),
    }, 'Admin user created.');
    if (saved) form.reset();
  };

  const title = {
    orders: 'Orders',
    customers: 'Customers',
    discounts: 'Discounts',
    reviews: 'Reviews',
    'store-settings': 'Store settings',
    'admin-users': 'Admin users',
  }[section] || 'Store operations';

  return (
    <section id={section} className="mt-8 scroll-mt-24" aria-labelledby="operations-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="operations-title" className="text-xl font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-[#7B8C99]">
            {section === 'orders' && 'Review orders and move them through their fulfillment status.'}
            {section === 'customers' && 'Customers appear when they create an account or place an order.'}
            {section === 'discounts' && 'Create discount codes and control their eligibility.'}
            {section === 'reviews' && 'Approve customer reviews before they appear publicly.'}
            {section === 'store-settings' && 'Manage public contact details, delivery fees, and payment availability.'}
            {section === 'admin-users' && 'Manage staff accounts and access roles.'}
          </p>
        </div>
        {isLoading && <RefreshCw size={17} className="animate-spin text-[#20837D]" aria-label="Loading" />}
      </div>
      {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {!canManage && section !== 'customers' && section !== 'orders' && (
        <p className="mb-4 rounded-xl border border-[#E2E9ED] bg-white px-4 py-3 text-sm text-[#718293]">Your staff role can view these records but cannot change them.</p>
      )}

      {(section === 'orders' || section === 'customers') && (
        <form onSubmit={(event) => { event.preventDefault(); setPage(1); loadData(); }} className="mb-4 flex max-w-lg gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Search {title}</span>
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91A0AB]" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${title.toLowerCase()}...`} className={`${fieldClass} mt-0 pl-9`} />
          </label>
          <button type="submit" className="rounded-lg border border-[#DDE5EA] px-4 text-sm font-medium text-[#526777]">Search</button>
        </form>
      )}

      {section === 'orders' && (
        <div className="overflow-x-auto rounded-2xl border border-[#E2E9ED] bg-white">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-[#F8FAFB] text-xs uppercase tracking-wide text-[#718293]">
              <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Items &amp; personalization</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F2]">
              {items.map((order) => (
                <tr key={order._id} className="align-top">
                  <td className="px-4 py-4"><p className="font-semibold">{order.orderNumber}</p><p className="mt-1 text-xs text-[#8795A0]">{new Date(order.createdAt).toLocaleString('en-IN')}</p></td>
                  <td className="px-4 py-4"><p>{order.customer.name}</p><p className="mt-1 text-xs text-[#718293]">{order.customer.email}</p><p className="mt-1 text-xs text-[#718293]">{order.customer.phone}</p></td>
                  <td className="max-w-[360px] px-4 py-4">
                    {order.items.map((item, itemIndex) => {
                      const personalization = item.personalization;
                      const photos = [
                        ...(typeof personalization?.photo === 'string' ? [personalization.photo] : []),
                        ...(Array.isArray(personalization?.photos)
                          ? personalization.photos.filter((photo) => typeof photo === 'string')
                          : []),
                      ];
                      return (
                        <div key={`${item.productId}-${itemIndex}`} className="mb-3 last:mb-0">
                          <p>{item.name} × {item.quantity}</p>
                          {personalization && (
                            <div className="mt-1 space-y-1 rounded-lg bg-[#F8FAFB] p-2 text-xs text-[#526777]">
                              {personalization.size && <p><span className="font-semibold">{personalization.sizeOptionLabel || 'Size'}:</span> {personalization.size}</p>}
                              {personalization.lightOption && <p><span className="font-semibold">Lights:</span> {personalization.lightOption === 'on' ? 'On' : 'Off'}</p>}
                              {personalization.color && <p><span className="font-semibold">Color:</span> {personalization.customColor || personalization.color}</p>}
                              {personalization.name && <p className="break-words"><span className="font-semibold">Personalization:</span> {personalization.name}</p>}
                              {personalization.message && <p className="break-words whitespace-pre-wrap"><span className="font-semibold">Gift message:</span> {personalization.message}</p>}
                              {personalization.fontStyle && <p>Font: {personalization.fontStyle}</p>}
                              {personalization.designStyle && <p>Design: {personalization.designStyle}</p>}
                              {photos.map((photo, photoIndex) => {
                                const extension = personalizationImageExtension(photo);
                                if (!extension) return null;
                                return (
                                  <div key={`photo-${photoIndex}`} className="flex items-center gap-2 pt-1">
                                    <img src={photo} alt={`Personalization upload ${photoIndex + 1}`} className="h-10 w-10 rounded-md object-cover" />
                                    <a
                                      href={photo}
                                      download={`${order.orderNumber}-item-${itemIndex + 1}-photo-${photoIndex + 1}.${extension}`}
                                      className="inline-flex items-center gap-1 font-semibold text-[#176B8A] hover:underline"
                                    >
                                      <Download size={13} />
                                      Download photo {photoIndex + 1}
                                    </a>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </td>
                  <td className="px-4 py-4 font-semibold">₹{Number(order.total).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-4"><p className="capitalize">{order.paymentMethod}</p><p className="mt-1 text-xs capitalize text-[#718293]">{order.paymentStatus}</p>{canManage && order.paymentMethod === 'cod' && order.status === 'delivered' && order.paymentStatus !== 'paid' && <button type="button" onClick={() => saveJson(`/api/admin/commerce/orders/${order._id}`, 'PATCH', { paymentStatus: 'paid' }, 'Cash payment marked as received.')} className="mt-2 text-xs font-semibold text-[#167A75]">Mark paid</button>}</td>
                  <td className="px-4 py-4">
                    {canManage && order.status !== 'cancelled' && order.status !== 'delivered' ? (
                      <select value={order.status} onChange={(event) => saveJson(`/api/admin/commerce/orders/${order._id}`, 'PATCH', { status: event.target.value }, 'Order status updated.')} className="h-9 rounded-lg border border-[#DDE5EA] px-2 text-xs">
                        {[order.status, ...orderNextStatuses[order.status]].map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                      </select>
                    ) : <span className="capitalize">{order.status.replaceAll('_', ' ')}</span>}
                  </td>
                </tr>
              ))}
              {!isLoading && items.length === 0 && <tr><td colSpan="6" className="px-4 py-12 text-center text-[#8795A0]">No orders yet. Orders placed through checkout will appear here.</td></tr>}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-[#EDF0F2] px-4 py-3 text-xs text-[#718293]">
            <span>Page {page} of {pages}</span>
            <div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Previous</button><button type="button" disabled={page >= pages} onClick={() => setPage((value) => value + 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Next</button></div>
          </div>
        </div>
      )}

      {section === 'customers' && (
        <div className="overflow-x-auto rounded-2xl border border-[#E2E9ED] bg-white">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-[#F8FAFB] text-xs uppercase tracking-wide text-[#718293]"><tr><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Account</th><th className="px-4 py-3">Orders</th><th className="px-4 py-3">Lifetime value</th><th className="px-4 py-3">Last order</th></tr></thead>
            <tbody className="divide-y divide-[#EDF0F2]">
              {items.map((customer) => <tr key={customer._id}><td className="px-4 py-4"><p className="font-semibold">{customer.name}</p><a className="mt-1 block text-xs text-[#607D91]" href={`mailto:${customer.email}`}>{customer.email}</a></td><td className="px-4 py-4">{customer.phone || '—'}</td><td className="px-4 py-4">{customer.hasAccount ? 'Registered' : 'Guest'}</td><td className="px-4 py-4">{customer.orderCount}</td><td className="px-4 py-4">₹{Number(customer.lifetimeValue).toLocaleString('en-IN')}</td><td className="px-4 py-4">{customer.lastOrderAt ? new Date(customer.lastOrderAt).toLocaleDateString('en-IN') : '—'}</td></tr>)}
              {!isLoading && items.length === 0 && <tr><td colSpan="6" className="px-4 py-12 text-center text-[#8795A0]">Customers will appear after they create an account or place an order.</td></tr>}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-[#EDF0F2] px-4 py-3 text-xs text-[#718293]"><span>Page {page} of {pages}</span><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Previous</button><button type="button" disabled={page >= pages} onClick={() => setPage((value) => value + 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Next</button></div></div>
        </div>
      )}

      {section === 'discounts' && (
        <>
          {canManage && (
            <button type="button" onClick={() => setEditing({})} className={`${buttonClass} mb-4`}><Plus size={16} />Create discount</button>
          )}
          {editing && canManage && (
            <form onSubmit={submitDiscount} className="mb-5 grid gap-4 rounded-2xl border border-[#DDE8EB] bg-white p-5 md:grid-cols-3">
              <label className="text-xs font-semibold">Code<input name="code" defaultValue={editing.code || ''} required minLength="3" maxLength="40" className={fieldClass} /></label>
              <label className="text-xs font-semibold">Type<select name="type" defaultValue={editing.type || 'percentage'} className={fieldClass}><option value="percentage">Percentage</option><option value="fixed">Fixed amount (INR)</option></select></label>
              <label className="text-xs font-semibold">Value<input name="value" type="number" min="0.01" step="0.01" defaultValue={editing.value ?? ''} required className={fieldClass} /></label>
              <label className="text-xs font-semibold">Minimum subtotal<input name="minimumSubtotal" type="number" min="0" step="0.01" defaultValue={editing.minimumSubtotal ?? 0} className={fieldClass} /></label>
              <label className="text-xs font-semibold">Maximum redemptions<input name="maxRedemptions" type="number" min="1" step="1" defaultValue={editing.maxRedemptions ?? ''} className={fieldClass} /></label>
              <label className="text-xs font-semibold">Starts at<input name="startsAt" type="datetime-local" defaultValue={editing.startsAt ? new Date(editing.startsAt).toISOString().slice(0, 16) : ''} className={fieldClass} /></label>
              <label className="text-xs font-semibold">Expires at<input name="expiresAt" type="datetime-local" defaultValue={editing.expiresAt ? new Date(editing.expiresAt).toISOString().slice(0, 16) : ''} className={fieldClass} /></label>
              <div className="flex items-end gap-2"><button type="submit" disabled={isSaving} className={buttonClass}><Check size={16} />{isSaving ? 'Saving…' : 'Save'}</button><button type="button" onClick={() => setEditing(null)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button></div>
            </form>
          )}
          <div className="overflow-x-auto rounded-2xl border border-[#E2E9ED] bg-white">
            <table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-[#F8FAFB] text-xs uppercase tracking-wide text-[#718293]"><tr><th className="px-4 py-3">Code</th><th className="px-4 py-3">Discount</th><th className="px-4 py-3">Minimum</th><th className="px-4 py-3">Redemptions</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead>
              <tbody className="divide-y divide-[#EDF0F2]">{items.map((discount) => <tr key={discount._id}><td className="px-4 py-4 font-semibold">{discount.code}</td><td className="px-4 py-4">{discount.type === 'percentage' ? `${discount.value}%` : `₹${discount.value}`}</td><td className="px-4 py-4">₹{Number(discount.minimumSubtotal).toLocaleString('en-IN')}</td><td className="px-4 py-4">{discount.redeemedCount}{discount.maxRedemptions ? ` / ${discount.maxRedemptions}` : ' / unlimited'}</td><td className="px-4 py-4">{discount.isActive ? 'Active' : 'Hidden'}</td><td className="px-4 py-4">{canManage && <div className="flex gap-2"><button type="button" onClick={() => setEditing(discount)} aria-label={`Edit ${discount.code}`} className="rounded-lg p-2 hover:bg-[#F2F7F7]"><Edit3 size={16} /></button><button type="button" onClick={() => saveJson(`/api/admin/commerce/discounts/${discount._id}`, 'PATCH', { isActive: !discount.isActive }, discount.isActive ? 'Discount disabled.' : 'Discount enabled.')} aria-label={`${discount.isActive ? 'Disable' : 'Enable'} ${discount.code}`} className="rounded-lg p-2 hover:bg-red-50"><Trash2 size={16} /></button></div>}</td></tr>)}{!isLoading && items.length === 0 && <tr><td colSpan="6" className="px-4 py-12 text-center text-[#8795A0]">No discount codes created yet.</td></tr>}</tbody>
            </table>
          </div>
        </>
      )}

      {section === 'reviews' && (
        <>
          <div className="mb-4 flex items-center gap-2"><label className="text-sm font-medium" htmlFor="review-status">Show reviews</label><select id="review-status" value={reviewStatus} onChange={(event) => setReviewStatus(event.target.value)} className="h-10 rounded-lg border border-[#DDE5EA] bg-white px-3 text-sm"><option value="pending">Awaiting approval</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></div>
          <div className="grid gap-4 lg:grid-cols-2">{items.map((review) => <article key={review._id} className="rounded-2xl border border-[#E2E9ED] bg-white p-5"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{review.title}</p><p className="mt-1 text-xs text-[#718293]">{review.customerName}{review.productName ? ` · ${review.productName}` : ''}</p><p className="mt-1 text-sm text-amber-600">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</p></div><span className="rounded-full bg-[#F1F4F6] px-3 py-1 text-xs capitalize">{review.status}</span></div><p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#526777]">{review.description}</p>{review.image && <img src={review.image} alt="Customer review" className="mt-4 max-h-48 rounded-xl object-cover" />}{canManage && review.status !== 'approved' && <button type="button" onClick={() => saveJson(`/api/admin/commerce/reviews/${review._id}`, 'PATCH', { status: 'approved' }, 'Review approved.')} className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">Approve</button>}{canManage && review.status !== 'rejected' && <button type="button" onClick={() => saveJson(`/api/admin/commerce/reviews/${review._id}`, 'PATCH', { status: 'rejected' }, 'Review rejected.')} className="ml-2 mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">Reject</button>}</article>)}{!isLoading && items.length === 0 && <p className="col-span-full rounded-xl border border-dashed border-[#DDE6EB] bg-white px-4 py-12 text-center text-sm text-[#8795A0]">No {reviewStatus} reviews.</p>}</div>
        </>
      )}

      {section === 'store-settings' && settings && (
        <form onSubmit={submitSettings} className="grid gap-5 rounded-2xl border border-[#E2E9ED] bg-white p-5 sm:grid-cols-2">
          <label className="text-xs font-semibold">Store name<input name="storeName" defaultValue={settings.storeName} required minLength="2" maxLength="120" className={fieldClass} /></label>
          <label className="text-xs font-semibold">Contact email<input name="contactEmail" type="email" defaultValue={settings.contactEmail} className={fieldClass} /></label>
          <label className="text-xs font-semibold">Contact phone<input name="contactPhone" defaultValue={settings.contactPhone} maxLength="30" className={fieldClass} /></label>
          <label className="text-xs font-semibold">Working hours<input name="workingHours" defaultValue={settings.workingHours} maxLength="200" className={fieldClass} /></label>
          <label className="text-xs font-semibold sm:col-span-2">Address<textarea name="address" defaultValue={settings.address} maxLength="500" rows="3" className={`${fieldClass} h-auto py-3`} /></label>
          <label className="text-xs font-semibold">Delivery fee (INR)<input name="shippingFee" type="number" min="0" step="0.01" defaultValue={settings.shippingFee} className={fieldClass} /></label>
          <label className="text-xs font-semibold">Free delivery from (INR)<input name="freeShippingThreshold" type="number" min="0" step="0.01" defaultValue={settings.freeShippingThreshold} className={fieldClass} /></label>
          <div className="flex flex-wrap gap-5 sm:col-span-2"><label className="flex items-center gap-2 text-sm"><input name="allowCashOnDelivery" type="checkbox" defaultChecked={settings.allowCashOnDelivery} className="accent-[#20837D]" />Cash on delivery</label><label className="flex items-center gap-2 text-sm"><input name="allowRazorpay" type="checkbox" defaultChecked={settings.allowRazorpay} className="accent-[#20837D]" />Allow Razorpay</label></div>
          <p className="text-xs leading-5 text-[#8795A0] sm:col-span-2">Razorpay remains unavailable to customers until test keys are configured in the server environment.</p>
          {canManage && <div className="sm:col-span-2"><button type="submit" disabled={isSaving} className={buttonClass}><Check size={16} />{isSaving ? 'Saving…' : 'Save store settings'}</button></div>}
        </form>
      )}

      {section === 'admin-users' && (
        admin.role !== 'super_admin'
          ? <p className="rounded-xl border border-[#E2E9ED] bg-white px-4 py-6 text-sm text-[#718293]">Only a super administrator can manage admin accounts.</p>
          : <>
            <form onSubmit={submitAdminUser} className="mb-5 grid gap-4 rounded-2xl border border-[#E2E9ED] bg-white p-5 md:grid-cols-4">
              <label className="text-xs font-semibold">Name<input name="name" required minLength="2" maxLength="100" className={fieldClass} /></label>
              <label className="text-xs font-semibold">Email<input name="email" type="email" required maxLength="254" className={fieldClass} /></label>
              <label className="text-xs font-semibold">Temporary password<input name="password" type="password" required minLength="12" maxLength="1024" autoComplete="new-password" className={fieldClass} /></label>
              <div className="flex items-end gap-2"><label className="flex-1 text-xs font-semibold">Role<select name="role" className={fieldClass}><option value="staff">Staff</option><option value="manager">Manager</option><option value="super_admin">Super admin</option></select></label><button type="submit" disabled={isSaving} className={buttonClass}><Plus size={16} />Add</button></div>
            </form>
            <div className="overflow-x-auto rounded-2xl border border-[#E2E9ED] bg-white"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-[#F8FAFB] text-xs uppercase tracking-wide text-[#718293]"><tr><th className="px-4 py-3">Admin</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Last sign-in</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead><tbody className="divide-y divide-[#EDF0F2]">{items.map((user) => <tr key={user._id}><td className="px-4 py-4"><p className="font-semibold">{user.name}</p><p className="mt-1 text-xs text-[#718293]">{user.email}</p></td><td className="px-4 py-4"><select value={user.role} disabled={user._id === admin.id} onChange={(event) => saveJson(`/api/admin/users/${user._id}`, 'PATCH', { role: event.target.value }, 'Admin role updated.')} className="h-9 rounded-lg border px-2 text-xs"><option value="staff">Staff</option><option value="manager">Manager</option><option value="super_admin">Super admin</option></select></td><td className="px-4 py-4">{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString('en-IN') : 'Never'}</td><td className="px-4 py-4">{user.isActive ? 'Active' : 'Disabled'}</td><td className="px-4 py-4">{user._id !== admin.id && <button type="button" onClick={() => saveJson(`/api/admin/users/${user._id}`, 'PATCH', { isActive: !user.isActive }, user.isActive ? 'Admin account disabled.' : 'Admin account enabled.')} className="rounded-lg border px-3 py-2 text-xs">{user.isActive ? 'Disable' : 'Enable'}</button>}</td></tr>)}</tbody></table></div>
          </>
      )}
    </section>
  );
}

export default AdminOperations;
