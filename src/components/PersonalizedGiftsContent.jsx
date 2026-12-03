import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ShoppingBag, Star } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import PersonalizedProductCustomization, { ProductPreview } from './PersonalizedProductCustomization';
import { personalizedProducts, recipientCategories } from '../data/personalizedData';
import { ourCollectionProducts } from '../data/ourCollectionProducts';

const formatPrice = (price) => `₹${price.toLocaleString('en-IN')}`;

function PersonalizedGiftsContent({ onAddToBag, onBuyNow }) {
  const location = useLocation();
  const [savedCustomizations, setSavedCustomizations] = useState({});
  const [catalogProducts, setCatalogProducts] = useState(() => [
    ...personalizedProducts,
    ...ourCollectionProducts.map((product) => ({
      ...product,
      rating: 4.8,
      reviewCount: 64,
      description: `${product.name} is thoughtfully made for birthdays, anniversaries, weddings and memorable everyday gifting.`,
      customizationOptions: ['photo', 'name', 'message', 'design'],
      personalized: true,
    })),
  ]);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/products?catalog=personalized', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('The personalized-gift catalog could not be loaded.');
        const catalog = await response.json();
        if (!Array.isArray(catalog.items)) throw new Error('The personalized-gift catalog response was invalid.');
        setCatalogProducts((current) => {
          const merged = new Map(current.map((product) => [product.id, product]));
          catalog.items.forEach((product) => merged.set(product.id, product));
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
      <section className="mx-auto max-w-7xl px-4 py-8 sm:py-12 lg:px-8">
        <Link to="/personalized" className="inline-flex items-center gap-2 text-sm font-semibold text-[#456B87] transition hover:text-[#153B60]"><ArrowLeft size={16} />All personalized gifts</Link>
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_24px_70px_rgba(21,59,96,0.12)]">
            {savedCustomizations[selectedProduct.id] ? (
              <ProductPreview
                key={`${selectedProduct.id}-saved-preview`}
                product={selectedProduct}
                {...savedCustomizations[selectedProduct.id]}
                isHero
              />
            ) : (
              <img src={selectedProduct.image} alt={selectedProduct.name} className="aspect-[4/3] w-full object-cover lg:aspect-[4/5]" />
            )}
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7890A2]">{selectedProduct.category}</p>
            <h1 className="mt-3 font-display text-4xl leading-tight text-[#153B60] sm:text-5xl">{selectedProduct.name}</h1>
            <div className="mt-4 flex items-center gap-2 text-sm text-[#A9874D]"><Star size={16} fill="currentColor" /><span className="font-semibold">{selectedProduct.rating}</span><span className="text-[#7890A2]">· {selectedProduct.reviewCount} reviews</span></div>
            <span className="mt-4 inline-flex rounded-full border border-[#CFE2D5] bg-[#F1F8F3] px-3 py-1.5 text-xs font-semibold text-[#397153]">In stock</span>
            <div className="mt-5 flex items-center gap-3">
              <span className="text-2xl font-semibold text-[#153B60]">{formatPrice(selectedProduct.price)}</span>
              {selectedProduct.originalPrice && <span className="text-sm text-[#8998A4] line-through">{formatPrice(selectedProduct.originalPrice)}</span>}
            </div>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#587186]">{selectedProduct.description}</p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-[#456B87]">
              {['Gift-ready packaging', 'Made with care', 'Personalized for you'].map((benefit) => <span key={benefit} className="rounded-full border border-[#D8E5EF] bg-white px-3 py-2">{benefit}</span>)}
            </div>
            <div className="mt-8 scroll-mt-32" id="customize-gift">
              <PersonalizedProductCustomization
                key={selectedProduct.id}
                product={selectedProduct}
                onAddToBag={onAddToBag}
                onBuyNow={onBuyNow}
                onSave={(customization) => setSavedCustomizations((current) => ({
                  ...current,
                  [selectedProduct.id]: customization,
                }))}
              />
            </div>
          </div>
        </div>
        {frequentlyBought.length > 0 && (
          <div className="mt-14 border-t border-[#E1E8ED] pt-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A793F]">Complete the gift</p>
            <h2 className="mt-2 font-display text-3xl text-[#153B60]">Frequently bought together</h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
              {frequentlyBought.map((product) => (
                <article key={product.id} className="overflow-hidden rounded-[22px] border border-[#DFE7EC] bg-white shadow-[0_14px_36px_rgba(21,59,96,0.06)]">
                  <Link to={`/personalized/${product.id}`} className="block">
                    <img src={product.image} alt={product.name} loading="lazy" className="aspect-square w-full object-cover" />
                  </Link>
                  <div className="p-3 sm:p-4">
                    <Link to={`/personalized/${product.id}`} className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#153B60] hover:text-[#3E6687]">{product.name}</Link>
                    <p className="mt-2 text-base font-semibold text-[#153B60]">{formatPrice(product.price)}</p>
                    <button type="button" onClick={() => onAddToBag(product)} className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-[#183B56] px-3 py-2 text-xs font-semibold text-[#183B56] transition hover:bg-[#183B56] hover:text-white">
                      <ShoppingBag size={14} /> Add to Cart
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

  return (
    <div>
      <section id="personalized-products" className="bg-[#F7FAFC] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7890A2]">Thoughtful gifts, chosen for them</p>
            <h2 className="mt-2 font-display text-3xl text-[#153B60] sm:text-4xl">Shop by Recipient</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {recipientCategories.map((category) => (
              <div
                key={category.id}
                className="h-full overflow-hidden rounded-[20px] border border-[#E2EAF0] bg-white shadow-[0_12px_30px_rgba(21,59,96,0.06)]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EAF2F8]">
                  <img src={category.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                </div>
                <span className="flex h-[60px] items-center px-3 text-xs font-semibold leading-4 text-[#153B60] sm:px-4 sm:text-sm">
                  {category.title}
                </span>
              </div>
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
