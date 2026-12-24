import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, LockKeyhole, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';

const formatPrice = (amount) => `₹${amount.toLocaleString('en-IN')}`;

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Razorpay Checkout could not be loaded. Please try again.'));
    document.body.appendChild(script);
  });
}

function CheckoutPage({ items, onOrderPlaced }) {
  const navigate = useNavigate();
  const [orderItems, setOrderItems] = useState([]);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [settings, setSettings] = useState(null);
  const [settingsError, setSettingsError] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const idempotencyKey = useRef(null);
  const [customerName, setCustomerName] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/store/settings')
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Store checkout settings could not be loaded.');
        return result.settings;
      })
      .then((storeSettings) => {
        if (!active) return;
        setSettings(storeSettings);
        setPaymentMethod(storeSettings.allowCashOnDelivery ? 'cod' : 'razorpay');
      })
      .catch((error) => {
        console.error('Checkout settings could not be loaded.', error);
        if (active) setSettingsError(error.message || 'Store checkout settings could not be loaded.');
      });
    return () => { active = false; };
  }, []);

  const subtotal = (orderPlaced ? orderItems : items).reduce((sum, item) => sum + item.price * item.quantity, 0);
  const displayedItems = orderPlaced ? orderItems : items;
  const discountAmount = appliedCoupon ? Math.min(appliedCoupon.discountAmount, subtotal) : 0;
  const shippingAmount = settings && settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold
    ? 0
    : Number(settings?.shippingFee || 0);
  const total = Math.max(0, subtotal - discountAmount + shippingAmount);

  const cancelPendingOrder = async (orderId, message, cancellationKey) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/cancel-pending`, {
        method: 'POST',
        headers: { 'Idempotency-Key': cancellationKey },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'The pending order could not be cancelled.');
      if (result.cancelled) {
        setCheckoutError(message);
        idempotencyKey.current = null;
      }
    } catch (error) {
      console.error('Pending payment order cancellation failed.', error);
      setCheckoutError(`${message} If the order still appears pending, contact the store with order ID ${orderId}.`);
    }
  };

  const applyCoupon = async (event) => {
    event.preventDefault();
    setCouponError('');
    setIsApplyingCoupon(true);
    try {
      const response = await fetch('/api/orders/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, subtotal }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'That discount code could not be applied.');
      setAppliedCoupon({ code: result.code, discountAmount: result.discountAmount });
    } catch (error) {
      setAppliedCoupon(null);
      setCouponError(error.message || 'That discount code could not be applied.');
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setCheckoutError('');
    setIsSubmitting(true);
    let createdOrderId = '';
    try {
      if (!settings) throw new Error(settingsError || 'Store checkout settings are still loading.');
      if (!idempotencyKey.current) idempotencyKey.current = crypto.randomUUID();
      const values = new FormData(event.currentTarget);
      setCustomerName(String(values.get('fullName') || ''));
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey.current,
        },
        body: JSON.stringify({
          customer: {
            name: values.get('fullName'),
            email: values.get('email'),
            phone: values.get('phone'),
            address: values.get('address'),
            city: values.get('city'),
            postalCode: values.get('postalCode'),
          },
          items: items.map((item) => ({
            productId: item.baseProductId || item.id,
            quantity: item.quantity,
            personalization: item.personalization,
            deliveryPreference: item.deliveryPreference,
          })),
          paymentMethod,
          couponCode: appliedCoupon?.code || '',
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Your order could not be placed.');
      if (result.order.status === 'cancelled') {
        idempotencyKey.current = null;
        throw new Error('This checkout attempt was cancelled. Please try placing your order again.');
      }
      createdOrderId = result.order.id;
      const cancellationKey = idempotencyKey.current;
      setOrderItems(items);
      setReceipt(result.order);

      if (paymentMethod === 'cod') {
        setOrderPlaced(true);
        onOrderPlaced();
        setIsSubmitting(false);
        return;
      }
      if (!result.payment?.keyId || !result.payment?.orderId) {
        throw new Error('Online payment could not be started. Please contact the store before retrying.');
      }
      await loadRazorpay();
      let paymentCompleted = false;
      const payment = new window.Razorpay({
        key: result.payment.keyId,
        amount: result.payment.amount,
        currency: 'INR',
        order_id: result.payment.orderId,
        name: settings.storeName,
        description: `Order ${result.order.orderNumber}`,
        prefill: {
          name: values.get('fullName'),
          email: values.get('email'),
          contact: values.get('phone'),
        },
        handler: async (paymentResult) => {
          paymentCompleted = true;
          try {
            const verifyResponse = await fetch(`/api/orders/${createdOrderId}/verify-payment`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(paymentResult),
            });
            const verifyResult = await verifyResponse.json();
            if (!verifyResponse.ok) throw new Error(verifyResult.error || 'Payment verification failed.');
            setReceipt((current) => ({ ...current, ...verifyResult.order }));
            setOrderPlaced(true);
            idempotencyKey.current = null;
            onOrderPlaced();
          } catch (error) {
            console.error('Razorpay payment verification failed.', error);
            setCheckoutError(`${error.message || 'Payment verification failed.'} Contact the store if your payment was deducted.`);
          }
        },
        modal: {
          ondismiss: () => {
            if (!paymentCompleted) {
              void cancelPendingOrder(createdOrderId, 'Payment was not completed. Your pending order has been cancelled.', cancellationKey);
            }
          },
        },
      });
      payment.on('payment.failed', (event) => {
        if (paymentCompleted) return;
        const message = event.error?.description || 'Payment failed. Your pending order has been cancelled.';
        void cancelPendingOrder(createdOrderId, message, cancellationKey);
      });
      payment.open();
      setIsSubmitting(false);
    } catch (error) {
      console.error('Checkout submission failed.', error);
      if (createdOrderId && paymentMethod === 'razorpay') {
        await cancelPendingOrder(createdOrderId, error.message || 'Online payment could not be started.', idempotencyKey.current);
      } else {
        setCheckoutError(error.message || 'Your order could not be placed.');
      }
      setIsSubmitting(false);
    }
  };

  if (orderPlaced) {
    return (
      <main className="min-h-screen bg-[#F5F9FC] px-4 py-10 text-[#183B56] sm:py-16">
        <div className="mx-auto max-w-2xl rounded-[32px] border border-[#E3EDF4] bg-white p-8 text-center shadow-[0_30px_80px_rgba(24,59,86,0.09)] sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF7FC] text-[#087CC1]">
            <Check size={30} />
          </div>
          <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#6a8194]">Thank you for choosing us</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">Thank you{customerName ? `, ${customerName}` : ''}.</h1>
          <p className="mt-4 leading-7 text-[#5d7383]">
            Your order has been sent to the store. Keep your order number for reference.
          </p>
          <div className="mt-8 rounded-[24px] bg-[#F5F9FC] p-5 text-left">
            <div className="mb-4 flex items-center justify-between gap-4">
              <span className="text-sm text-[#5d7383]">Order number</span>
              <span className="font-semibold">{receipt?.orderNumber}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-[#5d7383]">Order total</span>
              <span className="text-xl font-semibold">{formatPrice(receipt?.total ?? subtotal)}</span>
            </div>
            <p className="mt-2 text-sm capitalize text-[#5d7383]">Payment: {receipt?.paymentMethod || paymentMethod} · {receipt?.paymentStatus || (paymentMethod === 'cod' ? 'pay on delivery' : 'paid')}</p>
            {orderItems.some((item) => item.personalization) && (
              <div className="mt-5 space-y-3 border-t border-[#E3EDF4] pt-4">
                {orderItems.filter((item) => item.personalization).map((item) => (
                  <div key={item.id} className="flex items-start gap-3 text-sm">
                    {item.personalization.photo && <img src={item.personalization.photo} alt="Uploaded personalization" className="h-12 w-12 rounded-lg object-cover" />}
                    {item.personalization.photos?.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {item.personalization.photos.map((photo, index) => (
                          <img key={index} src={photo} alt={`Uploaded magazine photo ${index + 1}`} className="h-12 w-12 rounded-lg object-cover" />
                        ))}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-medium text-[#183B56]">{item.name}</p>
                      {item.personalization.size && <p className="mt-1 text-xs text-[#5d7383]">{item.personalization.sizeOptionLabel || 'Size'}: {item.personalization.size}</p>}
                      {item.personalization.lightOption && <p className="mt-1 text-xs text-[#5d7383]">Lights: {item.personalization.lightOption === 'on' ? 'On' : 'Off'}</p>}
                      {item.personalization.color && <p className="mt-1 text-xs text-[#5d7383]">Color: {item.personalization.customColor || item.personalization.color}</p>}
                      {item.personalization.name && <p className="mt-1 text-xs text-[#5d7383]">Name: {item.personalization.name}</p>}
                      {item.personalization.message && <p className="mt-1 text-xs text-[#5d7383]">Message: {item.personalization.message}</p>}
                      {item.personalization.giftWrap && <p className="mt-1 text-xs text-[#5d7383]">Gift wrap: Yes (+ ₹30.00)</p>}
                      {(item.personalization.fontStyle || item.personalization.designStyle) && (
                        <p className="mt-1 text-xs text-[#5d7383]">{[item.personalization.fontStyle, item.personalization.designStyle].filter(Boolean).join(' · ')}</p>
                      )}
                      {item.deliveryPreference?.location && <p className="mt-1 text-xs text-[#5d7383]">Delivery area: {item.deliveryPreference.location}</p>}
                      {item.deliveryPreference?.date && <p className="mt-1 text-xs text-[#5d7383]">Preferred date: {item.deliveryPreference.date}</p>}
                      {item.deliveryPreference?.slot && <p className="mt-1 text-xs text-[#5d7383]">Preferred time: {item.deliveryPreference.slot}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#183B56] px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#234d72]"
          >
            <ArrowLeft size={16} />
            Continue shopping
          </button>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F9FC] px-4 text-center text-[#183B56]">
        <div className="max-w-md rounded-[32px] border border-[#E3EDF4] bg-white p-8 shadow-[0_30px_80px_rgba(24,59,86,0.09)]">
          <ShoppingBag size={30} className="mx-auto text-[#5d7383]" />
          <h1 className="mt-5 font-display text-4xl">Your bag is empty</h1>
          <p className="mt-3 text-sm leading-6 text-[#5d7383]">Add a thoughtful gift before you head to checkout.</p>
          <button type="button" onClick={() => navigate('/')} className="mt-7 rounded-full bg-[#183B56] px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white">
            Back to shop
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F9FC] px-4 py-6 text-[#183B56] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3EDF4] pb-5">
          <Logo darkText />
          <button type="button" onClick={() => navigate('/')} className="inline-flex items-center gap-2 text-sm font-medium text-[#5d7383] transition hover:text-[#183B56]">
            <ArrowLeft size={16} />
            Back to shop
          </button>
        </header>

        <div className="mt-8 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#6a8194]">
          <span className="text-[#183B56]">01 Bag</span>
          <span className="h-px w-8 bg-[#D9E7EF]" />
          <span className="text-[#183B56]">02 Delivery</span>
          <span className="h-px w-8 bg-[#D9E7EF]" />
          <span>03 Confirmation</span>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <form onSubmit={handleSubmit} className="space-y-6">
            <section className="rounded-[28px] border border-[#E3EDF4] bg-white p-6 shadow-[0_18px_50px_rgba(24,59,86,0.05)] sm:p-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6a8194]">Delivery details</p>
              <h1 className="mt-2 font-display text-4xl">Where should we send it?</h1>
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-medium text-[#183B56]">
                  Full name
                  <input required name="fullName" autoComplete="name" className="mt-2 w-full rounded-2xl border border-[#D9E7EF] bg-[#FBFDFF] px-4 py-3 outline-none transition focus:border-[#87CEEB]" placeholder="Your name" />
                </label>
                <label className="text-sm font-medium text-[#183B56]">
                  Phone number
                  <input required name="phone" type="tel" autoComplete="tel" pattern="(?:[0-9]|\x2B|\x20|\x2D|\x28|\x29){10,15}" className="mt-2 w-full rounded-2xl border border-[#D9E7EF] bg-[#FBFDFF] px-4 py-3 outline-none transition focus:border-[#87CEEB]" placeholder="+91 98765 43210" />
                </label>
                <label className="text-sm font-medium text-[#183B56] sm:col-span-2">
                  Email address
                  <input required name="email" type="email" autoComplete="email" className="mt-2 w-full rounded-2xl border border-[#D9E7EF] bg-[#FBFDFF] px-4 py-3 outline-none transition focus:border-[#87CEEB]" placeholder="you@example.com" />
                </label>
                <label className="text-sm font-medium text-[#183B56] sm:col-span-2">
                  Address
                  <textarea required name="address" autoComplete="street-address" rows="3" className="mt-2 w-full resize-y rounded-2xl border border-[#D9E7EF] bg-[#FBFDFF] px-4 py-3 outline-none transition focus:border-[#87CEEB]" placeholder="House number, street, area" />
                </label>
                <label className="text-sm font-medium text-[#183B56]">
                  City
                  <input required name="city" autoComplete="address-level2" className="mt-2 w-full rounded-2xl border border-[#D9E7EF] bg-[#FBFDFF] px-4 py-3 outline-none transition focus:border-[#87CEEB]" placeholder="City" />
                </label>
                <label className="text-sm font-medium text-[#183B56]">
                  PIN code
                  <input required name="postalCode" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{6}" className="mt-2 w-full rounded-2xl border border-[#D9E7EF] bg-[#FBFDFF] px-4 py-3 outline-none transition focus:border-[#87CEEB]" placeholder="6-digit PIN code" />
                </label>
              </div>
            </section>

            <section className="rounded-[28px] border border-[#E3EDF4] bg-white p-6 shadow-[0_18px_50px_rgba(24,59,86,0.05)] sm:p-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6a8194]">Payment preference</p>
              <h2 className="mt-2 font-display text-3xl">Choose how you&apos;d like to pay</h2>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {settings?.allowCashOnDelivery && (
                  <label className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-sm font-medium transition ${paymentMethod === 'cod' ? 'border-[#183B56] bg-[#F2F8FC]' : 'border-[#D9E7EF] bg-white'}`}>
                    <input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                    Cash on delivery
                  </label>
                )}
                {settings?.allowRazorpay && (
                  <label className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-sm font-medium transition ${paymentMethod === 'razorpay' ? 'border-[#183B56] bg-[#F2F8FC]' : 'border-[#D9E7EF] bg-white'}`}>
                    <input type="radio" name="paymentMethod" value="razorpay" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} />
                    Pay online (Razorpay)
                  </label>
                )}
              </div>
              {settings && !settings.allowRazorpay && (
                <p className="mt-3 text-xs leading-5 text-[#71869A]">Online payment is unavailable until Razorpay test credentials are configured by the store.</p>
              )}
            </section>

            <div className="rounded-2xl border border-[#E3EDF4] bg-white p-5">
              <form onSubmit={applyCoupon} className="flex flex-wrap gap-3">
                <label className="min-w-[180px] flex-1 text-xs font-medium text-[#5d7383]">
                  Discount code
                  <input value={couponCode} onChange={(event) => setCouponCode(event.target.value)} maxLength="40" className="mt-2 h-11 w-full rounded-xl border border-[#D9E7EF] bg-[#FBFDFF] px-3 text-sm uppercase outline-none focus:border-[#87CEEB]" placeholder="Enter code" />
                </label>
                <button type="submit" disabled={isApplyingCoupon || !couponCode.trim()} className="self-end rounded-xl border border-[#D9E7EF] px-5 py-3 text-sm font-semibold text-[#183B56] disabled:opacity-50">{isApplyingCoupon ? 'Checking…' : 'Apply code'}</button>
              </form>
              {couponError && <p role="alert" className="mt-3 text-xs text-red-700">{couponError}</p>}
              {appliedCoupon && <p role="status" className="mt-3 text-xs text-emerald-700">{appliedCoupon.code} applied — {formatPrice(discountAmount)} off.</p>}
            </div>

            {settingsError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{settingsError}</p>}
            {checkoutError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{checkoutError}</p>}
            <button type="submit" disabled={isSubmitting || !settings || (!settings.allowCashOnDelivery && !settings.allowRazorpay)} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#183B56] px-6 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-white shadow-[0_18px_40px_rgba(24,59,86,0.18)] transition hover:bg-[#234d72] disabled:cursor-not-allowed disabled:opacity-50">
              {isSubmitting ? 'Processing…' : `Place order · ${formatPrice(total)}`}
            </button>
            <p className="flex items-center justify-center gap-2 text-center text-xs text-[#6a8194]">
              <LockKeyhole size={14} />
              Card and payment details are handled securely by Razorpay.
            </p>
          </form>

          <aside className="rounded-[28px] border border-[#E3EDF4] bg-white p-6 shadow-[0_18px_50px_rgba(24,59,86,0.05)] sm:p-8 lg:sticky lg:top-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6a8194]">Your selection</p>
                <h2 className="mt-2 font-display text-3xl">Order summary</h2>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF7FC] text-[#183B56]">
                <ShoppingBag size={18} />
              </span>
            </div>
            <div className="mt-6 space-y-4">
              {displayedItems.map((item) => (
                <div key={item.id} className="flex gap-4 border-b border-[#EEF2F5] pb-4">
                  <div className="relative">
                    <img src={item.image} alt={item.name} className="h-20 w-16 rounded-xl object-cover" />
                    <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#183B56] px-1 text-xs font-semibold text-white">{item.quantity}</span>
                  </div>
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#183B56]">{item.name}</p>
                      {item.personalization && (
                        <div className="mt-1 space-y-1 text-[11px] leading-4 text-[#71869A]">
                          {item.personalization.size && <p>{item.personalization.sizeOptionLabel || 'Size'}: {item.personalization.size}</p>}
                          {item.personalization.lightOption && <p>Lights: {item.personalization.lightOption === 'on' ? 'On' : 'Off'}</p>}
                          {item.personalization.color && <p>Color: {item.personalization.customColor || item.personalization.color}</p>}
                          {item.personalization.name && <p>Name: {item.personalization.name}</p>}
                          {item.personalization.message && <p>Message: {item.personalization.message}</p>}
                          {item.personalization.giftWrap && <p>Gift wrap: Yes (+ ₹30.00)</p>}
                          {(item.personalization.fontStyle || item.personalization.designStyle) && (
                            <p>{[item.personalization.fontStyle, item.personalization.designStyle].filter(Boolean).join(' · ')}</p>
                          )}
                          {item.deliveryPreference?.location && <p>Delivery area: {item.deliveryPreference.location}</p>}
                          {item.deliveryPreference?.date && <p>Preferred date: {item.deliveryPreference.date}</p>}
                          {item.deliveryPreference?.slot && <p>Preferred time: {item.deliveryPreference.slot}</p>}
                          {item.personalization.photo && <img src={item.personalization.photo} alt="Uploaded personalization" className="mt-2 h-10 w-10 rounded-md object-cover" />}
                          {item.personalization.photos?.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {item.personalization.photos.map((photo, index) => (
                                <img key={index} src={photo} alt={`Uploaded magazine photo ${index + 1}`} className="h-10 w-10 rounded-md object-cover" />
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <p className="shrink-0 text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between text-[#5d7383]"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              {discountAmount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount{appliedCoupon ? ` (${appliedCoupon.code})` : ''}</span><span>−{formatPrice(discountAmount)}</span></div>}
              <div className="flex justify-between text-[#5d7383]"><span>Delivery</span><span className="font-medium">{shippingAmount === 0 ? 'Complimentary' : formatPrice(shippingAmount)}</span></div>
              <div className="flex justify-between border-t border-[#E3EDF4] pt-4 text-base font-semibold text-[#183B56]"><span>Total</span><span>{formatPrice(total)}</span></div>
            </div>
            <p className="mt-5 rounded-2xl bg-[#F2F8FC] p-4 text-xs leading-5 text-[#5d7383]">Every order is carefully packed with a little extra joy.</p>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default CheckoutPage;
