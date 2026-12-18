import { useState } from 'react';
import { ArrowRight, Gem, Heart, MessageCircle, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { contactConfig } from '../data/contactConfig';

const features = [
  { title: 'Premium Quality', Icon: Gem },
  { title: 'Fast & Safe Delivery', Icon: Truck },
  { title: 'Made with Love', Icon: Heart },
];

function PersonalizedPromoSection({ product }) {
  const [activeTab, setActiveTab] = useState('Description');
  const tabs = ['Description', 'Additional Information', 'Reviews'];
  const customizationOptions = Array.isArray(product.customizationOptions)
    ? product.customizationOptions
    : ['photo', 'message'];
  const customizationSummary = [
    customizationOptions.includes('photo') && 'Photo upload',
    customizationOptions.includes('name') && 'Custom text',
    customizationOptions.includes('message') && 'Gift message',
    customizationOptions.includes('design') && 'Design choices',
  ].filter(Boolean).join(' and ') || 'Personalized on request';
  const whatsappHref = contactConfig.whatsapp
    ? `https://wa.me/${contactConfig.whatsapp}?text=${encodeURIComponent('Hi, I need assistance with a personalized gift.')}`
    : '';

  return (
    <section aria-labelledby="personalized-support-title" className="relative isolate overflow-hidden bg-[#F2F8FC] px-4 py-12 text-[#183B56] sm:py-16 lg:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-[#DCEFF9]/70 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-[#DCEFF9]/60 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {features.map(({ title, Icon }) => (
            <article
              key={title}
              className="group flex min-h-32 flex-col items-center justify-center gap-3 rounded-[24px] border border-[#CDE4F0] bg-[#E4F1F8] px-4 py-6 text-center shadow-[0_12px_28px_rgba(24,59,86,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(24,59,86,0.14)]"
            >
              <Icon aria-hidden="true" size={32} strokeWidth={1.7} className="text-[#397FA3] transition-transform duration-300 group-hover:scale-110" />
              <h3 className="text-sm font-semibold text-[#183B56] sm:text-base">{title}</h3>
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-8 sm:mt-16">
          <div className="w-full overflow-hidden rounded-[24px] border border-[#D9E7EF] bg-white shadow-[0_20px_50px_rgba(24,59,86,0.1)]">
            <div role="tablist" aria-label="Product information" className="grid grid-cols-3 border-b border-[#E1EDF3] bg-[#F8FBFD]">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  id={`product-info-tab-${tab.toLowerCase().replace(/\s+/g, '-')}`}
                  aria-selected={activeTab === tab}
                  aria-controls="product-info-panel"
                  onClick={() => setActiveTab(tab)}
                  className={`min-h-12 border-b-2 px-2 py-3 text-[11px] font-semibold transition-colors sm:text-sm ${
                    activeTab === tab
                      ? 'border-[#397FA3] text-[#183B56]'
                      : 'border-transparent text-[#5D7383] hover:text-[#397FA3]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div
              id="product-info-panel"
              role="tabpanel"
              aria-labelledby={`product-info-tab-${activeTab.toLowerCase().replace(/\s+/g, '-')}`}
              className="min-h-[300px] px-5 py-5 sm:px-7 sm:py-6"
            >
              {activeTab === 'Description' && (
                <>
                  <p className="text-sm leading-6 text-[#5D7383]">
                    {product.description || `Make ${product.name} a keepsake to treasure. Add a favourite photo and choose gift wrap or a personal message for a thoughtful finishing touch.`}
                  </p>
                  <h3 className="mt-5 text-sm font-semibold text-[#183B56]">Product Highlights</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-5 text-[#5D7383]">
                    <li>Personalized keepsake, made for meaningful moments</li>
                    {customizationOptions.includes('photo') && <li>Photo upload available for customization</li>}
                    {customizationOptions.includes('name') && <li>Custom text available for personalization</li>}
                    <li>Optional gift wrap and a heartfelt message</li>
                    <li>Thoughtfully packed for gifting</li>
                  </ul>
                </>
              )}
              {activeTab === 'Additional Information' && (
                <dl className="divide-y divide-[#E1EDF3] text-sm">
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                    <dt className="font-semibold text-[#183B56]">Category</dt>
                    <dd className="text-[#5D7383]">{product.category || 'Personalized gift'}</dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                    <dt className="font-semibold text-[#183B56]">Customization</dt>
                    <dd className="text-[#5D7383]">{customizationSummary}</dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                    <dt className="font-semibold text-[#183B56]">Gift wrap</dt>
                    <dd className="text-[#5D7383]">Available for ₹30.00</dd>
                  </div>
                </dl>
              )}
              {activeTab === 'Reviews' && (
                <p className="text-sm leading-6 text-[#5D7383]">
                  Customer reviews for this gift will appear here as they become available.
                </p>
              )}
            </div>
          </div>

          <div className="max-w-xl">
            <div className="mb-4 flex items-center justify-center gap-3 text-[#4E9BC1]">
              <span className="h-px w-12 bg-[#4E9BC1]" />
              <Heart size={20} strokeWidth={1.8} />
              <span className="h-px w-12 bg-[#4E9BC1]" />
            </div>
            <h2 className="font-display text-3xl leading-tight text-[#183B56] sm:text-4xl lg:text-5xl">
              A Little Something Special
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#5D7383] sm:text-base sm:leading-8">
              Turn your favourite memories into something you can treasure every day. Our personalized gifts are designed to add a magical touch to your space.
            </p>
            <Link
              to="/personalized#personalized-products"
              className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#183B56] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(24,59,86,0.18)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#214D73] hover:shadow-[0_16px_30px_rgba(24,59,86,0.24)]"
            >
              Discover More <ArrowRight size={17} />
            </Link>
            <div className="mt-8 rounded-[24px] border border-[#F2D5D4] bg-[#FFF1EF] px-5 py-6 text-center shadow-[0_12px_28px_rgba(121,13,41,0.08)] sm:px-7">
              <h2 id="personalized-support-title" className="font-display text-xl leading-tight text-[#321B19] sm:text-2xl">
                Need assistance with your gift?
              </h2>
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#790D29] px-6 py-3 text-xs font-bold tracking-[0.08em] text-white shadow-[0_8px_22px_rgba(121,13,41,0.18)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#620A21] hover:shadow-[0_14px_30px_rgba(121,13,41,0.24)] sm:text-sm"
                >
                  <MessageCircle size={19} />
                  CHAT WITH OUR TEAM
                  <ArrowRight size={17} />
                </a>
              ) : (
                <p className="mt-4 text-sm text-[#6D514E]">Our team is here to help with your gift.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with our team on WhatsApp"
          className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#1FAF65] text-white shadow-[0_10px_28px_rgba(31,175,101,0.36)] transition duration-300 hover:-translate-y-1 hover:scale-105 hover:bg-[#159455] motion-reduce:transition-none sm:bottom-7 sm:right-7 sm:h-16 sm:w-16"
        >
          <MessageCircle size={29} strokeWidth={2} />
        </a>
      )}
    </section>
  );
}

export default PersonalizedPromoSection;
