import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Gift, Heart, ImagePlus, MessageCircle, Minus, Plus, ShoppingBag, UserRound, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ProductCard from './ProductCard';
import { personalizedProducts, recipientCategories } from '../data/personalizedData';
import { ourCollectionProducts } from '../data/ourCollectionProducts';
import { bestSellingProducts } from '../data/bestSellingProducts';
import { categoryOnlyProductIds, categoryOnlyProducts } from '../data/categoryOnlyProducts';
import { contactConfig } from '../data/contactConfig';
import PersonalizedPromoSection from './PersonalizedPromoSection';

const formatPrice = (price) => `₹${price.toLocaleString('en-IN')}`;
const giftWrapFee = 30;
const nameOnlyProductIds = new Set([
  'collection-engraved-pen',
  'collection-engraved-bottle',
  'collection-name-jewellery',
  'personalized-judge-desk-clock',
  'doctor-coat-desk-organizer-clock-plaque',
  'wood-name-board',
  'calendar-pen-stand',
  'customized-wallet',
  'customized-women-wallet',
  'customized-women-men-wallet',
  'customized-womens-sling-bag',
  'customized-wallet-with-keychain',
  'sling-bag-black',
  'sling-bag-brown',
  'sling-bag-green',
  'sling-bag-pink',
  'sling-bag-red',
  'customised-wooden-pendrive-30gb',
  'combo-steel-bottle-metal-key-pen',
  'customised-metal-bracelet',
  'customised-silicone-bracelet',
  'customised-steel-qube-keychain',
  'customised-ring',
  'customised-farewell-diary',
  'customised-farewell-pen',
  'customised-farewell-friendship-book',
  'customised-resin-keychain',
]);
const photoAndOptionalTextProductIds = new Set([
  'collection-mobile-cover',
  'collection-crystal-led',
  'collection-led-photo-lamp',
  'collection-moon-lamp',
  'best-seller-personalized-couple-eyes-photo-frame',
  'customised-farewell-bow-card',
  'customised-ice-stick-frame',
  'customised-farewell-magazine',
  'customised-farewell-pass',
  'customised-farewell-bow-keychain-set',
  'customised-farewell-folding-frame',
  'customised-farewell-photo-cards',
]);
const noPhotoProductIds = new Set([
  'best-seller-horse-figurine-gift-box',
  'maroon-cream-farewell-cards',
  'sling-bag-black',
  'sling-bag-brown',
  'sling-bag-green',
  'sling-bag-pink',
  'sling-bag-red',
]);
const multiplePhotoProductLimits = new Map([
  ['best-seller-personalized-couple-photo-magazine', 3],
  ['best-seller-personalized-couple-eyes-photo-frame', 2],
]);
const coupleEyesPhotoFrameId = 'best-seller-personalized-couple-eyes-photo-frame';
const maximumPhotoSize = 1024 * 1024;

function ProductCustomizationOptions({ product, customization, setCustomization, orderActions }) {
  const { quantity, photo, photoName, photoError, photos, photosError, name, size, lightOption, color, colorOther, giftWrap, giftMessageEnabled, giftMessage } = customization;
  const photoInputId = `custom-product-photo-${product.id}`;
  const nameInputId = `custom-product-name-${product.id}`;
  const nameOnlyProduct = nameOnlyProductIds.has(product.id);
  const photoAndOptionalTextProduct = photoAndOptionalTextProductIds.has(product.id);
  const maximumPhotoCount = multiplePhotoProductLimits.get(product.id) || 0;
  const multiplePhotoProduct = maximumPhotoCount > 0;
  const noPhotoProduct = noPhotoProductIds.has(product.id);
  const categoryOnlyProduct = categoryOnlyProducts.find((item) => item.id === product.id);
  const sizeOptions = categoryOnlyProduct?.sizeOptions ?? [];
  const sizeOptionLabel = categoryOnlyProduct?.sizeOptionLabel || 'Size';
  const selectedSizeOption = sizeOptions.find((option) => option.label === size);
  const lightOptions = categoryOnlyProduct?.lightOptions ?? [];
  const selectedLightOption = lightOptions.find((option) => option.value === lightOption);
  const colorOptions = categoryOnlyProduct?.colorOptions ?? [];
  const selectedColorOption = colorOptions.find((option) => option.value === color);
  const requiredPhotoCount = product.id === coupleEyesPhotoFrameId ? 2 : 0;
  const customizationRequirementsMet = (requiredPhotoCount === 0 || photos.length === requiredPhotoCount)
    && (!categoryOnlyProductIds.has(product.id) || categoryOnlyProduct?.requiresPhoto === false || Boolean(photo))
    && (!sizeOptions.length || Boolean(selectedSizeOption))
    && (!lightOptions.length || Boolean(selectedLightOption))
    && (!colorOptions.length || Boolean(selectedColorOption))
    && (!selectedColorOption?.customValue || Boolean(colorOther.trim()))
    && (!categoryOnlyProduct?.requiresText || Boolean(name.trim()));
  const whatsappMessage = [
    "Hi, I'd like to order this gift:",
    `Product: ${product.name}`,
    selectedSizeOption && `${sizeOptionLabel}: ${selectedSizeOption.label}`,
    selectedLightOption && `Lights: ${selectedLightOption.label}`,
    selectedColorOption && `Color: ${selectedColorOption.customValue ? colorOther.trim() : selectedColorOption.label}`,
    `Quantity: ${quantity}`,
    `Total: ${formatPrice(((selectedSizeOption?.price ?? product.price) + (giftWrap ? giftWrapFee : 0)) * quantity)}`,
    name.trim() && `Personalization: ${name.trim()}`,
    giftWrap && 'Gift wrap: Yes',
    giftMessageEnabled && giftMessage.trim() && `Gift message: ${giftMessage.trim()}`,
    photo && `I will attach my selected photo${photoName ? ` (${photoName})` : ''} in this chat.`,
    photos.length > 0 && `I will attach my ${photos.length} selected photos in this chat.`,
  ].filter(Boolean).join('\n');
  const whatsappHref = contactConfig.whatsapp
    ? `https://wa.me/${contactConfig.whatsapp}?text=${encodeURIComponent(whatsappMessage)}`
    : '';

  const updateCustomization = (changes) => {
    setCustomization((current) => ({ ...current, ...changes }));
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      updateCustomization({ photoError: 'Choose a JPG, PNG, or WebP image.' });
      event.target.value = '';
      return;
    }

    if (file.size > 1024 * 1024) {
      updateCustomization({ photoError: 'Choose an image smaller than 1 MB.' });
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => updateCustomization({ photoError: 'We could not read that image. Please try another file.' });
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateCustomization({ photo: reader.result, photoName: file.name, photoError: '' });
      } else {
        updateCustomization({ photoError: 'We could not read that image. Please try another file.' });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleMultiplePhotoChange = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;

    if (photos.length + files.length > maximumPhotoCount) {
      updateCustomization({ photosError: `Choose up to ${maximumPhotoCount} photos in total.` });
      return;
    }

    if (files.some((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) {
      updateCustomization({ photosError: 'Choose JPG, PNG, or WebP images.' });
      return;
    }

    if (files.some((file) => file.size > maximumPhotoSize)) {
      updateCustomization({ photosError: 'Each photo must be smaller than 1 MB.' });
      return;
    }

    try {
      const newPhotos = await Promise.all(files.map((file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('We could not read one of those photos. Please try again.'));
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            resolve({ name: file.name, dataUrl: reader.result });
          } else {
            reject(new Error('We could not read one of those photos. Please try again.'));
          }
        };
        reader.readAsDataURL(file);
      })));

      setCustomization((current) => ({
        ...current,
        photos: [...current.photos, ...newPhotos],
        photosError: '',
      }));
    } catch (error) {
      updateCustomization({
        photosError: error instanceof Error ? error.message : 'We could not read those photos. Please try again.',
      });
    }
  };

  return (
    <div className="mt-7 space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-[#D9E7EF] bg-white px-4 py-3">
        <span className="text-sm font-semibold text-[#234B6B]">Quantity</span>
        <div className="flex items-center gap-4 rounded-full bg-[#F0F7FC] p-1">
          <button type="button" onClick={() => setCustomization((current) => ({ ...current, quantity: Math.max(1, current.quantity - 1) }))} aria-label="Decrease quantity" className="flex h-9 w-9 items-center justify-center rounded-full text-[#456B87] transition hover:bg-white">
            <Minus size={16} />
          </button>
          <span aria-live="polite" className="min-w-5 text-center text-sm font-semibold text-[#153B60]">{quantity}</span>
          <button type="button" onClick={() => setCustomization((current) => ({ ...current, quantity: Math.min(99, current.quantity + 1) }))} aria-label="Increase quantity" className="flex h-9 w-9 items-center justify-center rounded-full text-[#456B87] transition hover:bg-white">
            <Plus size={16} />
          </button>
        </div>
      </div>

      {sizeOptions.length > 0 && (
        <section className="rounded-2xl border border-[#D7E8F2] bg-[#F4F9FC] p-4">
          <label htmlFor={`custom-product-size-${product.id}`} className="block text-sm font-semibold text-[#234B6B]">
            {sizeOptionLabel === 'Size' ? 'Sizes' : sizeOptionLabel}
          </label>
          <select
            id={`custom-product-size-${product.id}`}
            value={size}
            onChange={(event) => updateCustomization({ size: event.target.value })}
            className="mt-3 min-h-11 w-full rounded-xl border border-[#D9E7EF] bg-white px-3 py-2.5 text-sm text-[#153B60] outline-none transition focus:border-[#4E9BC1]"
          >
            <option value="">Select a {sizeOptionLabel.toLowerCase()}</option>
            {sizeOptions.map((option) => (
              <option key={option.label} value={option.label}>{option.label} · {formatPrice(option.price)}</option>
            ))}
          </select>
          {!size && <p className="mt-2 text-xs text-[#71869A]">Choose a {sizeOptionLabel.toLowerCase()} to continue.</p>}
        </section>
      )}

      {lightOptions.length > 0 && (
        <section className="rounded-2xl border border-[#D7E8F2] bg-[#F4F9FC] p-4">
          <label htmlFor={`custom-product-lights-${product.id}`} className="block text-sm font-semibold text-[#234B6B]">Lights</label>
          <select
            id={`custom-product-lights-${product.id}`}
            value={lightOption}
            onChange={(event) => updateCustomization({ lightOption: event.target.value })}
            className="mt-3 min-h-11 w-full rounded-xl border border-[#D9E7EF] bg-white px-3 py-2.5 text-sm text-[#153B60] outline-none transition focus:border-[#4E9BC1]"
          >
            <option value="">Choose lights on or off</option>
            {lightOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </section>
      )}

      {colorOptions.length > 0 && (
        <section className="rounded-2xl border border-[#D7E8F2] bg-[#F4F9FC] p-4">
          <label htmlFor={`custom-product-color-${product.id}`} className="block text-sm font-semibold text-[#234B6B]">Color</label>
          <select
            id={`custom-product-color-${product.id}`}
            value={color}
            onChange={(event) => updateCustomization({ color: event.target.value, colorOther: '', walletImageSide: 'front' })}
            className="mt-3 min-h-11 w-full rounded-xl border border-[#D9E7EF] bg-white px-3 py-2.5 text-sm text-[#153B60] outline-none transition focus:border-[#4E9BC1]"
          >
            <option value="">Choose a color</option>
            {colorOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          {selectedColorOption?.customValue && (
            <label htmlFor={`custom-product-color-other-${product.id}`} className="mt-3 block text-sm font-medium text-[#234B6B]">
              Enter your preferred colour
              <input
                id={`custom-product-color-other-${product.id}`}
                type="text"
                value={colorOther}
                onChange={(event) => updateCustomization({ colorOther: event.target.value })}
                maxLength={60}
                required
                placeholder="Type a colour"
                className="mt-2 min-h-11 w-full rounded-xl border border-[#D9E7EF] bg-white px-3 py-2.5 text-sm text-[#153B60] outline-none transition placeholder:text-[#91A2AE] focus:border-[#4E9BC1]"
              />
            </label>
          )}
        </section>
      )}

      {nameOnlyProduct ? (
        <section className="rounded-2xl border border-[#D7E8F2] bg-[#F4F9FC] p-4">
          <label htmlFor={nameInputId} className="flex items-center gap-2 text-sm font-semibold text-[#234B6B]">
            <UserRound size={18} className="text-[#4E9BC1]" />
            {categoryOnlyProduct?.nameInputLabel
              || (categoryOnlyProduct?.requiresText ? 'Add text for the pen stand' : 'Enter a name to engrave')}
          </label>
          <input
            id={nameInputId}
            type="text"
            value={name}
            onChange={(event) => updateCustomization({ name: event.target.value })}
            maxLength={100}
            placeholder={categoryOnlyProduct?.nameInputPlaceholder
              || (categoryOnlyProduct?.requiresText ? 'Enter the text you want engraved' : 'Type a name to personalize')}
            className="mt-3 min-h-11 w-full rounded-xl border border-[#D9E7EF] bg-white px-3 py-2.5 text-sm text-[#153B60] outline-none transition placeholder:text-[#91A2AE] focus:border-[#4E9BC1]"
          />
          {categoryOnlyProduct?.requiresText && !name.trim() && (
            <p className="mt-2 text-xs text-[#9C3D35]">Add engraving text to continue.</p>
          )}
        </section>
      ) : multiplePhotoProduct ? (
        <section className="rounded-2xl border border-[#D7E8F2] bg-[#F4F9FC] p-4">
          <div className="flex items-center gap-2 text-[#234B6B]">
            <ImagePlus size={18} className="text-[#4E9BC1]" />
            <h2 className="text-sm font-semibold">
              {product.id === coupleEyesPhotoFrameId ? 'Upload 2 photos for your frame' : 'Upload photos for your magazine'}
            </h2>
          </div>
          <p className="mt-1 text-xs leading-5 text-[#71869A]">
            {requiredPhotoCount
              ? `Choose exactly ${requiredPhotoCount} JPG, PNG, or WebP photos (up to 1 MB each).`
              : `Choose up to ${maximumPhotoCount} JPG, PNG, or WebP photos (up to 1 MB each).`}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label htmlFor={photoInputId} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-[#C9DFEC] bg-white px-4 py-2 text-xs font-semibold text-[#315D7A] transition hover:bg-[#EFF7FC]">
              <ImagePlus size={15} /> Choose photos
            </label>
            <input id={photoInputId} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleMultiplePhotoChange} className="sr-only" />
            <span aria-live="polite" className="text-xs text-[#71869A]">{photos.length}/{maximumPhotoCount} selected</span>
          </div>
          {photos.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              {photos.map((selectedPhoto, index) => (
                <div key={`${selectedPhoto.name}-${index}`} className="min-w-0">
                  <div className="relative">
                    <img src={selectedPhoto.dataUrl} alt={`Selected magazine photo ${index + 1}`} className="aspect-square w-full rounded-xl border border-[#D7E8F2] object-cover" />
                    <button
                      type="button"
                      onClick={() => updateCustomization({
                        photos: photos.filter((_, photoIndex) => photoIndex !== index),
                        photosError: '',
                      })}
                      aria-label={`Remove photo ${index + 1}`}
                      className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#45627A] shadow transition hover:text-[#A53F3F]"
                    >
                      <X size={15} />
                    </button>
                  </div>
                  <p className="mt-1 truncate text-[10px] text-[#71869A]" title={selectedPhoto.name}>{selectedPhoto.name}</p>
                </div>
              ))}
            </div>
          )}
          {photosError && <p role="alert" className="mt-2 text-xs font-medium text-[#A53F3F]">{photosError}</p>}
          {requiredPhotoCount > 0 && !customizationRequirementsMet && (
            <p className="mt-2 text-xs font-medium text-[#A53F3F]">Upload exactly {requiredPhotoCount} photos to continue.</p>
          )}
        </section>
      ) : noPhotoProduct ? null : (
        <section className="rounded-2xl border border-[#D7E8F2] bg-[#F4F9FC] p-4">
          <div className="flex items-center gap-2 text-[#234B6B]">
            <ImagePlus size={18} className="text-[#4E9BC1]" />
            <h2 className="text-sm font-semibold">
              {categoryOnlyProduct?.photoPromptTitle || 'Upload your photo to customize'}
            </h2>
          </div>
          <p className="mt-1 text-xs leading-5 text-[#71869A]">
            {categoryOnlyProduct
              ? categoryOnlyProduct.photoUploadHint
              : 'Add a favourite photo (JPG, PNG, or WebP · up to 1 MB).'}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label htmlFor={photoInputId} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-[#C9DFEC] bg-white px-4 py-2 text-xs font-semibold text-[#315D7A] transition hover:bg-[#EFF7FC]">
              <ImagePlus size={15} /> {photo ? 'Change photo' : 'Choose photo'}
            </label>
            <input id={photoInputId} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} className="sr-only" />
            {photoName && <span className="max-w-[180px] truncate text-xs text-[#587186]">{photoName}</span>}
          </div>
          {photo && <img src={photo} alt="Selected customization preview" className="mt-3 h-16 w-16 rounded-xl border border-[#D7E8F2] object-cover" />}
          {photoError && <p role="alert" className="mt-2 text-xs font-medium text-[#A53F3F]">{photoError}</p>}
          {categoryOnlyProductIds.has(product.id) && !photo && (
            <p className="mt-2 text-xs font-medium text-[#A53F3F]">{categoryOnlyProduct.photoRequiredMessage}</p>
          )}
        </section>
      )}

      {photoAndOptionalTextProduct && (
        <section className="rounded-2xl border border-[#D7E8F2] bg-[#F4F9FC] p-4">
          <label htmlFor={nameInputId} className="flex items-center gap-2 text-sm font-semibold text-[#234B6B]">
            <UserRound size={18} className="text-[#4E9BC1]" />
            Add text to personalize <span className="font-normal text-[#71869A]">(optional)</span>
          </label>
          <input
            id={nameInputId}
            type="text"
            value={name}
            onChange={(event) => updateCustomization({ name: event.target.value })}
            maxLength={100}
            placeholder="Enter a name or short message"
            className="mt-3 min-h-11 w-full rounded-xl border border-[#D9E7EF] bg-white px-3 py-2.5 text-sm text-[#153B60] outline-none transition placeholder:text-[#91A2AE] focus:border-[#4E9BC1]"
          />
        </section>
      )}

      <section className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-[#D9E7EF] bg-[#F8FBFD] p-4">
        <div className="flex min-w-0 items-center gap-2 text-[#234B6B]">
          <Gift size={18} className="text-[#4E9BC1]" />
          <h2 className="text-sm font-semibold">Gift Wrap <span className="font-normal text-[#71869A]">(+ {formatPrice(giftWrapFee)})</span></h2>
        </div>
        <button type="button" role="switch" aria-checked={giftWrap} aria-label="Gift wrap" onClick={() => updateCustomization({ giftWrap: !giftWrap })} className="inline-flex min-w-[84px] shrink-0 items-center justify-end gap-2 whitespace-nowrap rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E9BC1]">
          <span className={`relative h-6 w-11 rounded-full transition-colors ${giftWrap ? 'bg-[#4E9BC1]' : 'bg-[#D9DEDF]'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${giftWrap ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </span>
          <span className="w-8 shrink-0 whitespace-nowrap text-right text-sm text-[#45627A]">{giftWrap ? 'Yes' : 'No'}</span>
        </button>
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-[#D9E7EF] bg-[#F8FBFD] p-4">
        <div className="flex min-w-0 items-center gap-2 text-[#234B6B]">
          <MessageCircle size={18} className="text-[#4E9BC1]" />
          <h2 className="text-sm font-semibold">Add a gift message?</h2>
        </div>
        <button type="button" role="switch" aria-checked={giftMessageEnabled} aria-label="Add a gift message" onClick={() => updateCustomization({ giftMessageEnabled: !giftMessageEnabled })} className="inline-flex min-w-[84px] shrink-0 items-center justify-end gap-2 whitespace-nowrap rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E9BC1]">
          <span className={`relative h-6 w-11 rounded-full transition-colors ${giftMessageEnabled ? 'bg-[#4E9BC1]' : 'bg-[#D9DEDF]'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${giftMessageEnabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </span>
          <span className="w-8 shrink-0 whitespace-nowrap text-right text-sm text-[#45627A]">{giftMessageEnabled ? 'Yes' : 'No'}</span>
        </button>
        {giftMessageEnabled && (
          <label className="col-span-2 mt-1 block text-xs font-semibold text-[#45627A]">
            Your message
            <textarea value={giftMessage} onChange={(event) => updateCustomization({ giftMessage: event.target.value })} maxLength={200} rows={3} placeholder="Write a little something special..." className="mt-2 w-full resize-y rounded-xl border border-[#D9E7EF] bg-white px-3 py-2.5 text-sm font-normal text-[#153B60] outline-none transition focus:border-[#4E9BC1]" />
            <span className="mt-1 block text-right font-normal text-[#8798A4]">{giftMessage.length}/200</span>
          </label>
        )}
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled={!customizationRequirementsMet}
          onClick={orderActions.addToCart}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#183B56] bg-white px-5 py-3 text-sm font-semibold text-[#183B56] transition hover:bg-[#EAF4FA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#397FA3] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag size={17} /> Add to Cart
        </button>
        <button
          type="button"
          disabled={!customizationRequirementsMet}
          onClick={orderActions.buyNow}
          className="buy-now-shake inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#183B56] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(24,59,86,0.2)] transition hover:bg-[#214D73] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#397FA3] disabled:cursor-not-allowed disabled:bg-[#183B56]/80 disabled:text-white disabled:opacity-100"
        >
          Buy Now <ArrowRight size={17} />
        </button>
        {whatsappHref && (
          customizationRequirementsMet ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#183B56] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#214D73] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#397FA3] sm:col-span-2"
            >
              <MessageCircle size={17} /> Order via WhatsApp
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#183B56] px-5 py-3 text-sm font-semibold text-white opacity-50 sm:col-span-2"
            >
              <MessageCircle size={17} /> Order via WhatsApp
            </button>
          )
        )}
      </div>
    </div>
  );
}

function PersonalizedProductDetail({ product, frequentlyBought, onAddToBag, onBuyNow, wishlistIds, onToggleWishlist }) {
  const [customization, setCustomization] = useState({
    quantity: 1,
    photo: '',
    photoName: '',
    photoError: '',
    photos: [],
    photosError: '',
    name: '',
    size: '',
    lightOption: '',
    color: '',
    colorOther: '',
    walletImageSide: 'front',
    giftWrap: false,
    giftMessageEnabled: false,
    giftMessage: '',
  });
  const categoryOnlyProduct = categoryOnlyProducts.find((item) => item.id === product.id);
  const sizeOptions = categoryOnlyProduct?.sizeOptions ?? [];
  const sizeOptionLabel = categoryOnlyProduct?.sizeOptionLabel || 'Size';
  const selectedSizeOption = sizeOptions.find((option) => option.label === customization.size);
  const lightOptions = categoryOnlyProduct?.lightOptions ?? [];
  const selectedLightOption = lightOptions.find((option) => option.value === customization.lightOption);
  const colorOptions = categoryOnlyProduct?.colorOptions ?? [];
  const selectedColorOption = colorOptions.find((option) => option.value === customization.color);
  const walletImage = customization.walletImageSide === 'inside'
    ? categoryOnlyProduct?.interiorImage || product.image
    : selectedColorOption?.image || product.image;
  const productPriceLabel = categoryOnlyProduct?.priceRange
    ? `${formatPrice(categoryOnlyProduct.priceRange.min)}–${formatPrice(categoryOnlyProduct.priceRange.max)}`
    : `${sizeOptions.length && !selectedSizeOption ? 'From ' : ''}${formatPrice(selectedSizeOption?.price ?? product.price)}`;

  const makeCartItem = () => {
    const uniqueId = globalThis.crypto?.randomUUID
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    return {
      ...product,
      id: `${product.id}-${uniqueId}`,
      baseProductId: product.id,
      price: (selectedSizeOption?.price ?? product.price) + (customization.giftWrap ? giftWrapFee : 0),
      quantity: customization.quantity,
      image: selectedColorOption?.image || product.image,
      personalization: {
        photo: customization.photo,
        ...(selectedSizeOption
          ? { size: selectedSizeOption.label, sizeOptionLabel }
          : {}),
        ...(selectedLightOption ? { lightOption: selectedLightOption.value } : {}),
        ...(selectedColorOption
          ? {
            color: selectedColorOption.value,
            ...(selectedColorOption.customValue ? { customColor: customization.colorOther.trim() } : {}),
          }
          : {}),
        ...(multiplePhotoProductLimits.has(product.id) && customization.photos.length > 0
          ? { photos: customization.photos.map((selectedPhoto) => selectedPhoto.dataUrl) }
          : {}),
        name: nameOnlyProductIds.has(product.id) || photoAndOptionalTextProductIds.has(product.id)
          ? customization.name.trim()
          : '',
        message: customization.giftMessageEnabled ? customization.giftMessage.trim() : '',
        giftWrap: customization.giftWrap,
      },
    };
  };

  const orderActions = {
    addToCart: () => onAddToBag(makeCartItem()),
    buyNow: () => onBuyNow(makeCartItem()),
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:py-12 lg:px-8">
      <Link to="/#featured-products" className="inline-flex items-center gap-2 text-sm font-semibold text-[#456B87] transition hover:text-[#153B60]"><ArrowLeft size={16} />Back to Our Collections</Link>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative overflow-hidden rounded-[28px] bg-white shadow-[0_24px_70px_rgba(21,59,96,0.12)]">
          <img src={walletImage} alt={customization.walletImageSide === 'inside' ? `${product.name} inside` : `${selectedColorOption?.label || ''} ${product.name}`} className="aspect-[4/3] w-full object-cover lg:aspect-[4/5]" />
          {categoryOnlyProduct?.interiorImage && (
            <>
              <button
                type="button"
                onClick={() => setCustomization((current) => ({ ...current, walletImageSide: 'front' }))}
                disabled={customization.walletImageSide === 'front'}
                aria-label="Show wallet front"
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#183B56] shadow transition hover:bg-white disabled:opacity-40"
              >
                <ArrowLeft size={20} />
              </button>
              <button
                type="button"
                onClick={() => setCustomization((current) => ({ ...current, walletImageSide: 'inside' }))}
                disabled={customization.walletImageSide === 'inside'}
                aria-label="Show wallet inside"
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#183B56] shadow transition hover:bg-white disabled:opacity-40"
              >
                <ArrowRight size={20} />
              </button>
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-[#183B56] shadow">
                {customization.walletImageSide === 'inside' ? 'Inside' : 'Front'}
              </span>
            </>
          )}
        </div>
        <div>
          <h1 className="text-2xl leading-tight text-[#153B60] sm:text-3xl">{product.name}</h1>
          <div className="mt-5 flex items-center gap-3">
            <span className="text-2xl font-semibold text-[#153B60]">{productPriceLabel}</span>
            {product.originalPrice && <span className="text-sm text-[#8998A4] line-through">{formatPrice(product.originalPrice)}</span>}
          </div>
          {categoryOnlyProductIds.has(product.id) && (
            <p className="mt-3 text-sm leading-6 text-[#587186]">{product.description}</p>
          )}
          <ProductCustomizationOptions
            product={product}
            customization={customization}
            setCustomization={setCustomization}
            orderActions={orderActions}
          />
        </div>
      </div>
      <PersonalizedPromoSection product={product} />
      {frequentlyBought.length > 0 && (
        <div className="mt-14 border-t border-[#E1E8ED] pt-10">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#397FA3]">Complete the gift</p>
          <h2 className="mt-2 font-display text-3xl text-[#153B60]">Frequently bought together</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
            {frequentlyBought.map((relatedProduct) => (
              <article key={relatedProduct.id} className="overflow-hidden rounded-[22px] border border-[#DFE7EC] bg-white shadow-[0_14px_36px_rgba(21,59,96,0.06)]">
                <div className="relative">
                  <Link to={`/personalized/${relatedProduct.id}`} className="block">
                    <img src={relatedProduct.image} alt={relatedProduct.name} loading="lazy" className="aspect-square w-full object-cover" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(relatedProduct.id)}
                    aria-label={wishlistIds.includes(relatedProduct.id) ? `Remove ${relatedProduct.name} from wishlist` : `Add ${relatedProduct.name} to wishlist`}
                    aria-pressed={wishlistIds.includes(relatedProduct.id)}
                    className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-white/90 text-[#790D29] shadow-md backdrop-blur transition hover:scale-105"
                  >
                    <Heart size={18} fill={wishlistIds.includes(relatedProduct.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <div className="p-3 sm:p-4">
                  <Link to={`/personalized/${relatedProduct.id}`} className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#153B60] hover:text-[#3E6687]">{relatedProduct.name}</Link>
                  <p className="mt-2 text-base font-semibold text-[#153B60]">{formatPrice(relatedProduct.price)}</p>
                  <button
                    type="button"
                    onClick={() => onAddToBag(relatedProduct)}
                    aria-label={`Add ${relatedProduct.name} to cart`}
                    title={`Add ${relatedProduct.name} to cart`}
                    className="mt-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#183B56] text-[#183B56] transition hover:bg-[#183B56] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#397FA3]"
                  >
                    <ShoppingBag size={18} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function PersonalizedGiftsContent({ onAddToBag, onBuyNow, wishlistIds, onToggleWishlist }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [catalogProducts, setCatalogProducts] = useState(() => [
    ...personalizedProducts,
    ...categoryOnlyProducts,
    ...ourCollectionProducts.map((product) => ({
      ...product,
      rating: 4.8,
      reviewCount: 64,
      description: `${product.name} is thoughtfully made for birthdays, anniversaries, weddings and memorable everyday gifting.`,
      customizationOptions: ['photo', 'name', 'message', 'design'],
      personalized: true,
    })),
    ...bestSellingProducts.map((product) => ({
      ...product,
      rating: 4.8,
      reviewCount: 64,
      description: `${product.name} is a customer favourite, thoughtfully selected for memorable gifting.`,
      customizationOptions: ['photo', 'name', 'message', 'design'],
      personalized: true,
    })),
  ]);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/products?catalog=all', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('The personalized-gift catalog could not be loaded.');
        const catalog = await response.json();
        if (!Array.isArray(catalog.items)) throw new Error('The personalized-gift catalog response was invalid.');
        setCatalogProducts((current) => {
          const merged = new Map(current.map((product) => [product.id, product]));
          catalog.items.forEach((product) => merged.set(product.id, product));
          categoryOnlyProducts.forEach((product) => merged.set(product.id, product));
          return [...merged.values()];
        });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        console.error('Personalized-gift catalog request failed.', error);
      });

    return () => controller.abort();
  }, []);
  const selectedProductId = location.pathname.startsWith('/personalized/')
    ? location.pathname.split('/')[2]
    : '';
  const selectedRecipientId = location.pathname.startsWith('/relationship/')
    ? location.pathname.split('/')[2]
    : '';
  const selectedRecipient = recipientCategories.find((category) => category.id === selectedRecipientId);
  const recipientProducts = selectedRecipient
    ? selectedRecipient.productIds
      .map((productId) => catalogProducts.find((product) => product.id === productId))
      .filter(Boolean)
    : [];
  const rawSelectedProduct = catalogProducts.find((product) => product.id === selectedProductId);
  const selectedProduct = rawSelectedProduct
    ? {
        ...rawSelectedProduct,
        customizationOptions: rawSelectedProduct.customizationOptions || ['photo', 'name', 'message', 'design'],
        rating: rawSelectedProduct.rating || 4.8,
        reviewCount: rawSelectedProduct.reviewCount || 64,
        description: rawSelectedProduct.description || `${rawSelectedProduct.name} is thoughtfully made for birthdays, anniversaries, weddings and memorable everyday gifting.`,
      }
    : null;
  const frequentlyBought = catalogProducts
    .filter((product) => product.id !== selectedProductId)
    .slice(0, 4);

  if (selectedRecipientId) {
    if (!selectedRecipient) {
      return (
        <section className="mx-auto max-w-7xl px-4 py-14 text-center sm:py-20 lg:px-8">
          <p className="text-sm text-[#69839A]">We couldn&apos;t find that relationship gift page.</p>
          <Link to="/personalized#personalized-products" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#153B60] px-5 py-3 text-sm font-semibold text-white"><ArrowLeft size={16} />Browse recipients</Link>
        </section>
      );
    }

    return (
      <section id="relationship-gifts" className="mx-auto min-h-[65vh] max-w-7xl px-4 py-8 sm:py-12 lg:px-8">
        <Link to="/personalized#personalized-products" className="inline-flex items-center gap-2 text-sm font-semibold text-[#456B87] transition hover:text-[#153B60]">
          <ArrowLeft size={16} /> Shop by Recipient
        </Link>
        <div className="mt-6 flex items-center gap-5 rounded-[26px] bg-[linear-gradient(120deg,#EAF3F8,#F7F1E8)] p-5 sm:p-8">
          <img src={selectedRecipient.image} alt="" className="hidden h-24 w-24 shrink-0 rounded-2xl object-cover sm:block" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7890A2]">Thoughtful gifts, chosen for them</p>
            <h1 className="mt-2 font-display text-3xl text-[#153B60] sm:text-4xl">{selectedRecipient.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#69839A]">{selectedRecipient.description}</p>
          </div>
        </div>
        {recipientProducts.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
            {recipientProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToBag={onAddToBag}
                onViewProduct={(selectedProduct) => {
                  navigate(`/personalized/${selectedProduct.id}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                animationDelay={index * 0.04}
                variant="catalog"
              />
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-2xl border border-dashed border-[#D9E7EF] bg-[#F8FBFF] px-5 py-8 text-center text-sm text-[#667B88]">
            We&apos;re preparing gifts for this recipient. Please check back soon.
          </p>
        )}
      </section>
    );
  }

  if (location.pathname.startsWith('/personalized/')) {
    if (!selectedProduct) {
      return (
        <section className="mx-auto max-w-7xl px-4 py-14 text-center sm:py-20 lg:px-8">
          <p className="text-sm text-[#69839A]">We couldn&apos;t find that personalized gift.</p>
          <Link to="/personalized" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#153B60] px-5 py-3 text-sm font-semibold text-white"><ArrowLeft size={16} />Back to personalized gifts</Link>
        </section>
      );
    }

    return (
      <PersonalizedProductDetail
        key={selectedProduct.id}
        product={selectedProduct}
        frequentlyBought={frequentlyBought}
        onAddToBag={onAddToBag}
        onBuyNow={onBuyNow}
        wishlistIds={wishlistIds}
        onToggleWishlist={onToggleWishlist}
      />
    );
  }

  return (
    <div>
      <section id="personalized-products" className="bg-[#F7FAFC] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <Link to="/" className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D9E7EF] bg-white px-4 py-2 text-sm font-semibold text-[#456B87] transition hover:border-[#B9D2E0] hover:text-[#153B60]">
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <div className="mb-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7890A2]">Thoughtful gifts, chosen for them</p>
            <h2 className="mt-2 font-display text-3xl text-[#153B60] sm:text-4xl">Shop by Recipient</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {recipientCategories.map((category) => (
              <Link
                key={category.id}
                to={`/relationship/${category.id}`}
                className="h-full overflow-hidden rounded-[20px] border border-[#E2EAF0] bg-white shadow-[0_12px_30px_rgba(21,59,96,0.06)] transition hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(21,59,96,0.12)]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EAF2F8]">
                  <img
                    src={category.image}
                    alt=""
                    loading="lazy"
                    onError={(event) => {
                      if (event.currentTarget.dataset.fallbackApplied) return;
                      event.currentTarget.dataset.fallbackApplied = 'true';
                      event.currentTarget.src = '/gift-box-3d.png';
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex min-h-[52px] items-center p-3 sm:min-h-[60px] sm:p-4">
                  <span className="block text-xs font-semibold leading-4 text-[#153B60] sm:text-sm">{category.title}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:py-14 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 rounded-[26px] bg-[linear-gradient(120deg,#EAF3F8,#F7F1E8)] p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7890A2]">A gift made just for them</p>
            <h2 className="mt-2 font-display text-2xl text-[#153B60] sm:text-3xl">Add a name, a photo, and a little meaning.</h2>
          </div>
          <Link to="/personalized/personalized-photo-mug" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#153B60] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#214D73]">Create a gift <ArrowRight size={16} /></Link>
        </div>
      </section>
    </div>
  );
}

export default PersonalizedGiftsContent;
