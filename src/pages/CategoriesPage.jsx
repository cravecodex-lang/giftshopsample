import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Menu,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AccountAuthModal from '../components/AccountAuthModal';
import CartDrawer from '../components/CartDrawer';
import Logo from '../components/Logo';
import QuickViewModal from '../components/QuickViewModal';
import SearchOverlay from '../components/SearchOverlay';
import WishlistDrawer from '../components/WishlistDrawer';
import { contactConfig } from '../data/contactConfig';
import { categoryOnlyProductIds, categoryOnlyProducts } from '../data/categoryOnlyProducts';
import { personalizedCategories, personalizedProducts } from '../data/personalizedData';
import { bestSellingProducts } from '../data/bestSellingProducts';
import { getProductImage } from '../data/productImages';
import { ourCollectionProducts } from '../data/ourCollectionProducts';
import './CategoriesPage.css';

const farewellAudiences = [
  'Friends Farewell Gifts',
  'Office Colleague Gifts',
  'Teacher Farewell Gifts',
  'Student Farewell Gifts',
  'Retirement Gifts',
  'Customized Memory Frames',
  'Group Farewell Gifts',
];

const returnGiftOccasions = [
  'Birthday',
  'Wedding',
  'Baby Shower',
  'Housewarming',
  'Engagement',
  'Corporate',
  'School Event',
];

const under99Category = {
  id: 'under-99',
  title: 'Gifts under ₹99',
  subtitle: 'Explore thoughtful gifts priced at ₹99 or less.',
  min: 0,
  max: 99,
  productIds: [],
};

const gifts100To299Category = {
  id: '100-299',
  title: 'Gifts ₹100 – ₹299',
  subtitle: 'Explore thoughtful gifts priced from ₹100 to ₹299.',
  min: 100,
  max: 299,
  productIds: [],
};

const gifts300To599Category = {
  id: '300-599',
  title: 'Gifts ₹300 – ₹599',
  subtitle: 'Explore thoughtful gifts priced from ₹300 to ₹599.',
  min: 300,
  max: 599,
  productIds: [],
};

const categoryImageCards = [
  {
    id: '3d-crystal',
    title: '3D Crystals',
    displayTitle: '3D Crystals',
    subtitle: 'A crystal keepsake made with your favourite photo.',
    image: '/3d-crystals-category-v2.png?v=2',
    productIds: [
      'single-head-3d-crystal-5cm',
      'double-head-3d-crystal-5cm',
      'double-head-3d-crystal-6x4x4cm',
      'double-head-3d-crystal-8x5x5cm',
      '3d-vertical-single-head-crystal',
      '3d-crystal-single-full',
      'pen-holder-crystal',
      'double-head-side-cut-crystal',
      'small-apple-crystal',
      'slim-apple-shape-crystal',
      'frame-crystal',
      'side-heart-crystal',
      'straight-heart-crystal',
      'double-heart-crystal',
      'paper-weight-crystal',
      'rotating-light-base-multicolour',
      'ultrasound-amber-crystal-globe',
      'yazhinis-ultrasound-crystal-ball',
      'engraved-indian-portrait-crystal-ball',
      'glowing-crystal-couple-portrait-keepsake',
      'cube-crystal-keychain',
      'heart-crystal-keychain',
      'round-crystal-keychain',
    ],
  },
  {
    id: 'wood-engravings',
    title: 'Wood Engravings',
    displayTitle: 'Wood Engravings',
    subtitle: 'Personalised wooden keepsakes, supplied with a stand.',
    image: '/Zip%20file/Zip%20file/Heart-Shaped%20Family%20Keepsake%20Plaque.webp',
    productIds: [
      'personalized-wooden-portrait-plaque',
      'wood-heart-family-plaque',
      'wood-together-forever-plaque',
      'wood-oval-engraving',
      'wood-heart-engraving',
      'wood-joined-heart-engraving',
      'wood-apple-shape',
      'wood-zig-zag-engraving',
      'wood-guitar-engraving',
      'wood-name-board',
      'wood-name-clock',
      'wood-butterfly-engraving',
      'wood-round-clock',
      'wooden-calendar-engraving',
      'wood-double-heart-engraving',
      'magnetic-closure-journal-pen-loop',
      'wood-leaf-carving-frame',
      'wood-table-pen-stand',
      'wood-triangle-pen-stand',
      'wood-rectangle-keychain',
      'wooden-acrylic-frame',
    ],
  },
  {
    id: '3d-model-pen-stand',
    title: '3D Model Pen Stand',
    displayTitle: '3D Model Pen Stand',
    subtitle: 'Wooden desk gifts with clocks, pen stands, and calendars.',
    image: '/Zip%20file/Zip%20file/Doctor%E2%80%99s%20Coat%20Desk%20Organizer%20and%20Clock%20Plaque.webp',
    productIds: [
      'personalized-judge-desk-clock',
      'doctor-coat-desk-organizer-clock-plaque',
      'clock-visiting-card-pen-stand',
      'calendar-pen-stand',
    ],
  },
  {
    id: 'sling-bag',
    title: 'Wallets and Sling Bags',
    displayTitle: 'Wallets and Sling Bags',
    subtitle: 'Everyday accessories in thoughtful designs.',
    image: '/wallets-and-sling-bags.png',
    productIds: [
      'customized-wallet',
      'customized-women-wallet',
      'customized-women-men-wallet',
      'customized-womens-sling-bag',
      'customized-wallet-with-keychain',
      'women-photo-engraved-wallet',
      'men-photo-engraved-wallet',
      'sling-bag-black',
      'sling-bag-brown',
      'sling-bag-green',
      'sling-bag-pink',
      'sling-bag-red',
    ],
  },
  {
    id: 'steel-products',
    title: 'Steel Products',
    displayTitle: 'Steel Products',
    subtitle: 'Durable steel essentials for everyday use.',
    image: '/steel-products.png',
    productIds: [
      'customised-temperature-bottle',
      'customised-phone-stand',
      'customised-wooden-pendrive-30gb',
      'combo-steel-bottle-metal-key-pen',
      'customised-metal-bracelet',
      'customised-silicone-bracelet',
      'plug-in-night-lamp',
      'customised-metal-pendant',
      'customised-envelope-pendant',
      'customised-steel-qube-keychain',
      'customised-rectangle-metal-keychain',
      'customised-ring',
      'personalised-vacuum-flask-set',
    ],
  },
];

const allPersonalizedCategory = {
  id: 'all-personalized',
  title: 'All Personalized Gifts',
  subtitle: 'Browse the full personalized collection.',
  productIds: personalizedProducts.map((product) => product.id),
};

const mergeCategoryCatalogProducts = (products) => {
  const mergedProducts = new Map(
    [...ourCollectionProducts, ...bestSellingProducts].map((product) => [product.id, product]),
  );
  products.forEach((product) => mergedProducts.set(product.id, product));
  [...categoryOnlyProducts]
    .sort((first, second) => first.price - second.price)
    .forEach((product) => mergedProducts.set(product.id, product));
  return [...mergedProducts.values()];
};

const navigationLinks = [
  { label: 'Home', to: '/' },
  { label: 'Categories', to: '/categories' },
  { label: 'Relationship', to: '/personalized?category=couple-gifts' },
  { label: 'Farewell Gifts', to: '/farewell-gifts' },
  { label: 'Hampers', to: '/categories?category=hampers#gift-categories' },
  { label: 'Return Gifts', to: '/combos' },
  { label: 'Contact Us', to: '/contact' },
];

function ProductCard({ product, isWishlisted, onToggleWishlist, onAddToBag, onBuyNow, onViewProduct, onCustomizeProduct, onZoomProduct, prefersReducedMotion, compact = false, isFarewellPage = false }) {
  const isCategoryOnlyProduct = categoryOnlyProductIds.has(product.id);
  const categoryOnlyProduct = categoryOnlyProducts.find((item) => item.id === product.id);
  const priceLabel = categoryOnlyProduct?.priceRange
    ? `₹${categoryOnlyProduct.priceRange.min.toLocaleString('en-IN')}–₹${categoryOnlyProduct.priceRange.max.toLocaleString('en-IN')}`
    : `${product.sizeOptions?.length || categoryOnlyProduct?.priceStartsFrom ? 'From ' : ''}₹${product.price.toLocaleString('en-IN')}`;
  const isDirectBuyProduct = categoryOnlyProduct?.directBuyNow === true;
  const requiresColorSelection = Array.isArray(categoryOnlyProduct?.colorOptions)
    && categoryOnlyProduct.colorOptions.length > 0;
  const [directBuyText, setDirectBuyText] = useState('');
  const imageFitClass = isCategoryOnlyProduct
    ? `${['crystal-keychain', '3d-crystal'].includes(categoryOnlyProduct?.categoryId) ? 'bg-black' : categoryOnlyProduct?.categoryId === 'sling-bag' ? 'bg-[#ead2ba]' : 'bg-white'} object-contain object-center`
    : 'object-cover';
  const image = (
    <img
      src={getProductImage(product)}
      alt={compact ? '' : product.name}
      loading="lazy"
      className={`w-full transition duration-500 group-hover:scale-105 ${product.id === 'wooden-calendar-engraving' ? 'wooden-calendar-card-image' : ''} ${compact
        ? `h-24 ${categoryOnlyProduct?.categoryId === 'sling-bag' ? 'bg-[#ead2ba]' : 'bg-white'} object-contain object-center sm:h-72`
        : `h-64 ${imageFitClass} sm:h-72`}`}
    />
  );

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4 }}
      whileHover={prefersReducedMotion ? undefined : { y: -5 }}
      className={`group overflow-hidden border border-[#dce9f5] bg-white shadow-[0_18px_48px_rgba(21,59,96,0.07)] ${compact ? 'rounded-[18px] sm:rounded-[26px]' : 'rounded-[26px]'} ${isCategoryOnlyProduct ? 'flex h-full flex-col' : ''}`}
    >
      <div className={`relative overflow-hidden ${categoryOnlyProduct?.categoryId === 'sling-bag' ? 'bg-[#ead2ba]' : 'bg-[#eaf4fd]'}`}>
        {compact ? (
          <button type="button" onClick={() => onZoomProduct(product)} aria-label={`Zoom ${product.name} image`} className="block w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#153b60]">
            {image}
          </button>
        ) : image}
        {product.badge ? (
          <span className="absolute left-4 top-4 rounded-full border border-white/60 bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#153b60] backdrop-blur">
            {product.badge}
          </span>
        ) : null}
        {!compact && (
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={isWishlisted}
            className={`absolute flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/90 shadow-sm backdrop-blur transition hover:scale-105 ${isWishlisted ? 'text-[#153b60]' : 'text-[#49677f]'}`}
          >
            <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div className={`${compact ? 'p-2.5 sm:p-5' : 'p-4 sm:p-5'} ${isCategoryOnlyProduct ? 'flex flex-1 flex-col' : ''}`}>
        {!isCategoryOnlyProduct && (
          <p className={compact ? 'hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7792a9] sm:block' : 'text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7792a9]'}>{product.category}</p>
        )}
        <h3 className={compact
          ? 'line-clamp-2 min-h-[2rem] font-display text-xs leading-4 text-[#153b60] sm:mt-2 sm:min-h-[3.2rem] sm:text-[1.6rem] sm:leading-tight'
          : isCategoryOnlyProduct
            ? 'mt-2 line-clamp-2 min-h-[3.5rem] font-display text-[1.35rem] leading-tight text-[#153b60] sm:text-[1.45rem]'
            : 'mt-2 min-h-[3.2rem] font-display text-[1.45rem] leading-tight text-[#153b60] sm:text-[1.6rem]'}>
          {compact ? (
            <button type="button" onClick={() => onViewProduct({ ...product, image: getProductImage(product) })} className="text-left">
              {product.name}
            </button>
          ) : product.name}
        </h3>
        {categoryOnlyProduct && categoryOnlyProduct.categoryId !== 'crystal-keychain' && (
          <p className="mt-2 min-h-6 w-fit max-w-full truncate rounded-full border border-[#D4E5F2] bg-[#EDF6FD] px-2 py-0.5 text-[10px] font-semibold leading-4 text-[#315D7A] sm:text-xs">{categoryOnlyProduct.shortDescription}</p>
        )}
        <div className={compact ? 'mt-1 flex min-h-7 items-center justify-between gap-1 sm:mt-3 sm:justify-start sm:gap-3' : `mt-3 flex min-h-7 items-center gap-3 ${isCategoryOnlyProduct ? 'pt-3' : ''}`}>
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className={compact ? 'text-xs font-semibold text-[#153b60] sm:text-lg' : 'text-lg font-semibold text-[#153b60]'}>{priceLabel}</span>
            {product.originalPrice ? (
              <span className={compact ? 'text-[9px] text-[#8ba0b1] line-through sm:text-sm' : 'text-sm text-[#8ba0b1] line-through'}>₹{product.originalPrice.toLocaleString('en-IN')}</span>
            ) : null}
          </div>
          {compact && (
            <button
              type="button"
              onClick={() => isFarewellPage
                ? onCustomizeProduct(product)
                : requiresColorSelection
                  ? onCustomizeProduct(product)
                  : onAddToBag({ ...product, image: getProductImage(product) })}
              aria-label={isFarewellPage ? `Personalize ${product.name}` : requiresColorSelection ? `Choose a color for ${product.name}` : `Add ${product.name} to bag`}
              title={isFarewellPage ? 'Personalize' : requiresColorSelection ? 'Choose a color' : 'Add to bag'}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#153b60] text-white sm:hidden"
            >
              {isFarewellPage ? <Sparkles size={14} /> : <ShoppingBag size={14} />}
            </button>
          )}
        </div>
        {isDirectBuyProduct && (
          <label className="mt-4 block text-xs font-semibold text-[#315D7A]">
            Text for personalization
            <input
              type="text"
              value={directBuyText}
              onChange={(event) => setDirectBuyText(event.target.value)}
              maxLength={60}
              placeholder="Enter the text to engrave"
              className="mt-1.5 min-h-10 w-full rounded-xl border border-[#dce9f5] bg-white px-3 text-sm font-normal text-[#243746] outline-none transition placeholder:text-[#8ba0b1] focus:border-[#397FA3] focus:ring-2 focus:ring-[#397FA3]/20"
            />
          </label>
        )}
        <div className={isCategoryOnlyProduct ? 'mt-auto flex items-center gap-2 pt-4' : compact ? 'mt-5 hidden items-center gap-2 sm:flex' : 'mt-5 flex items-center gap-2'}>
          {isCategoryOnlyProduct ? (
            isDirectBuyProduct ? (
              <button
                type="button"
                disabled={!directBuyText.trim()}
                onClick={() => onBuyNow({
                  ...product,
                  id: `${product.id}-${Date.now()}`,
                  baseProductId: product.id,
                  quantity: 1,
                  personalization: { name: directBuyText.trim() },
                })}
                className="inline-flex min-h-10 flex-1 items-center justify-center rounded-full bg-[#153b60] px-3 text-xs font-semibold text-white transition hover:bg-[#214d73] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#397FA3] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Buy Now
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onCustomizeProduct(product)}
                  className="inline-flex min-h-10 flex-1 items-center justify-center rounded-full bg-[#153b60] px-3 text-xs font-semibold text-white transition hover:bg-[#214d73] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#397FA3]"
                >
                  Customise
                </button>
                <button
                  type="button"
                  onClick={() => onCustomizeProduct(product)}
                  aria-label="Customise this gift before adding it to your cart"
                  title="Customise before adding to cart"
                  className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#153b60] text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#214d73] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9d9f5]"
                >
                  <ShoppingBag size={17} />
                  <Plus className="absolute right-[9px] top-[8px] rounded-full bg-[#153b60]" size={9} strokeWidth={3} />
                </button>
              </>
            )
          ) : (
            isFarewellPage ? (
              <button
                type="button"
                onClick={() => onCustomizeProduct(product)}
                aria-label={`Personalize ${product.name}`}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full bg-[#153b60] px-3 text-xs font-semibold text-white transition hover:bg-[#214d73] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#397FA3]"
              >
                <Sparkles size={15} />
                Personalize
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onViewProduct({ ...product, image: getProductImage(product) })}
                aria-label={`View ${product.name}`}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full border border-[#dce9f5] bg-[#f7fbff] px-3 text-xs font-semibold text-[#153b60] transition hover:border-[#b9d9f5] hover:bg-[#edf6ff]"
              >
                <Eye size={15} />
                View Product
              </button>
            )
          )}
          {!isCategoryOnlyProduct && !isFarewellPage && (
            <button
              type="button"
              onClick={() => onAddToBag({ ...product, image: getProductImage(product) })}
              aria-label={`Add ${product.name} to bag`}
              title="Add to bag"
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#153b60] text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#214d73] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9d9f5]"
            >
              <ShoppingBag size={17} />
              <Plus className="absolute right-[9px] top-[8px] rounded-full bg-[#153b60]" size={9} strokeWidth={3} />
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function CategoriesPage({
  products: initialProducts,
  homeCategories,
  cartItems,
  cartCount,
  wishlistIds,
  wishlistProducts,
  cartOpen,
  wishlistOpen,
  accountOpen,
  onSetAccountOpen,
  onPersonalizeProduct,
  onSetCartOpen,
  onSetWishlistOpen,
  onToggleWishlist,
  onAddToBag,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onBuyNow,
  onViewProduct,
  selectedProduct,
  onCloseProduct,
}) {
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();
  const isFarewellPage = location.pathname === '/farewell-gifts';
  const isComboPage = location.pathname === '/combos';
  const isUnder99Page = location.pathname === '/gifts-under-99';
  const is100To299Page = location.pathname === '/gifts-100-to-299';
  const is300To599Page = location.pathname === '/gifts-300-to-599';
  const budgetPageCategory = isUnder99Page
    ? under99Category
    : is100To299Page
      ? gifts100To299Category
      : is300To599Page
        ? gifts300To599Category
        : null;
  const isBudgetPage = budgetPageCategory !== null;
  const carouselRef = useRef(null);
  const productSectionRef = useRef(null);
  const [zoomedProduct, setZoomedProduct] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    isFarewellPage ? 'farewell-gifts' : isComboPage ? 'return-gifts' : budgetPageCategory?.id ?? categoryImageCards[0].id,
  );
  const [catalogProducts, setCatalogProducts] = useState(() => mergeCategoryCatalogProducts(initialProducts));
  const [hamperItemIds, setHamperItemIds] = useState([]);
  const [hamperPackaging, setHamperPackaging] = useState('Blue gift box');
  const [hamperCard, setHamperCard] = useState('Thank-you card');
  const [hamperMessage, setHamperMessage] = useState('');
  const [hamperError, setHamperError] = useState('');
  const [bulkQuantity, setBulkQuantity] = useState('1');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!zoomedProduct) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setZoomedProduct(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [zoomedProduct]);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/products?catalog=all', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('The product catalog could not be loaded.');
        const catalog = await response.json();
        if (!Array.isArray(catalog.items)) throw new Error('The product catalog response was invalid.');
        setCatalogProducts(mergeCategoryCatalogProducts(catalog.items));
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        console.error('Product catalog request failed.', error);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const categoryId = new URLSearchParams(location.search).get('category');
    if (location.pathname === '/categories' && categoryId === 'farewell-gifts') {
      navigate('/farewell-gifts', { replace: true });
      return;
    }
    if (location.pathname === '/categories' && categoryId === 'return-gifts') {
      navigate('/combos', { replace: true });
      return;
    }
    if (isFarewellPage) {
      setSelectedCategoryId('farewell-gifts');
      return;
    }
    if (isComboPage) {
      setSelectedCategoryId('return-gifts');
      return;
    }
    if (isBudgetPage) {
      setSelectedCategoryId(budgetPageCategory.id);
      return;
    }
    const productCategoryId = categoryId?.startsWith('product-category-')
      ? categoryId.slice('product-category-'.length)
      : '';
    if (productCategoryId && personalizedCategories.some((category) => category.id === productCategoryId)) {
      setSelectedCategoryId(`product-category-${productCategoryId}`);
      return;
    }
    if (categoryId && (
      homeCategories.some((category) => category.id === categoryId)
      || categoryImageCards.some((category) => category.id === categoryId)
      || categoryId === allPersonalizedCategory.id
    )) {
      setSelectedCategoryId(categoryId);
    }
  }, [budgetPageCategory, homeCategories, isBudgetPage, isComboPage, isFarewellPage, location.pathname, location.search, navigate]);

  const selectedProductCategory = personalizedCategories.find(
    (category) => selectedCategoryId === `product-category-${category.id}`,
  );
  const selectedCategory = isBudgetPage
    ? budgetPageCategory
    : selectedCategoryId === allPersonalizedCategory.id
      ? allPersonalizedCategory
    : selectedProductCategory
      ?? categoryImageCards.find((category) => category.id === selectedCategoryId)
    ?? homeCategories.find((category) => category.id === selectedCategoryId)
    ?? categoryImageCards[0];
  const isAnniversaryCategory = selectedCategoryId === 'anniversary';
  const categoryProducts = useMemo(() => {
    if (isBudgetPage) {
      return catalogProducts
        .filter((product) => {
          const startingPrice = product.priceRange?.min ?? product.price;
          return startingPrice >= budgetPageCategory.min && startingPrice <= budgetPageCategory.max;
        })
        .sort((first, second) =>
          (first.priceRange?.min ?? first.price) - (second.priceRange?.min ?? second.price),
        );
    }

    const allowedIds = selectedCategory?.productIds ?? [];
    const matches = catalogProducts.filter((product) => {
      if (selectedProductCategory?.id === 'mugs' && product.id === 'personalized-photo-mug') return false;
      const matchesCategory = selectedCategoryId === 'anniversary'
        ? allowedIds.includes(product.id)
        : selectedProductCategory
          ? product.categoryId === selectedProductCategory.id || product.menuCategoryId === selectedProductCategory.id
          : allowedIds.includes(product.id)
            || product.categoryId === selectedCategory?.id
            || product.category === selectedCategory?.title;
      if (!matchesCategory) return false;
      return true;
    });
    const sourceOrder = new Map(matches.map((product, index) => [product.id, index]));

    return matches.sort((first, second) => {
      if (selectedCategoryId === '3d-crystal' || selectedCategoryId === 'farewell-gifts') {
        return allowedIds.indexOf(first.id) - allowedIds.indexOf(second.id);
      }

      const getPopularity = (product) => {
        const badge = product.badge?.toLowerCase();
        if (badge === 'bestseller') return 2;
        if (badge === 'popular') return 1;
        return 0;
      };
      return getPopularity(second) - getPopularity(first)
        || sourceOrder.get(first.id) - sourceOrder.get(second.id);
    });
  }, [budgetPageCategory, catalogProducts, isBudgetPage, selectedCategory, selectedCategoryId, selectedProductCategory]);

  const searchResults = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const searchableProducts = [...catalogProducts, ...personalizedProducts];
    const matches = !query
      ? searchableProducts.slice(0, 6)
      : searchableProducts.filter((product) =>
        `${product.name} ${product.category} ${product.badge ?? ''}`.toLowerCase().includes(query),
      );
    return matches.map((product) => ({ ...product, image: getProductImage(product) }));
  }, [catalogProducts, searchTerm]);

  const displayWishlistProducts = useMemo(
    () => wishlistProducts.map((product) => ({ ...product, image: getProductImage(product) })),
    [wishlistProducts],
  );

  const scrollCarousel = (direction) => {
    const track = carouselRef.current;
    const card = track?.querySelector('.gift-category-carousel-card');
    if (!track || !card) return;
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 24;
    track.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const selectedHamperProducts = categoryProducts.filter((product) => hamperItemIds.includes(product.id));
  const hamperTotal = selectedHamperProducts.reduce((total, product) => total + product.price, 0);

  const handleHamperEnquiry = (event) => {
    event.preventDefault();
    if (!selectedHamperProducts.length) {
      setHamperError('Choose at least one gift to build your hamper.');
      return;
    }

    const itemNames = selectedHamperProducts.map((product) => product.name).join(', ');
    navigate('/contact', {
      state: {
        prefillSubject: 'Personalized gift enquiry',
        prefillMessage: [
          'I would like to enquire about building a custom hamper.',
          `Selected gifts: ${itemNames}.`,
          `Packaging: ${hamperPackaging}.`,
          `Greeting card: ${hamperCard}.`,
          `Personal message: ${hamperMessage.trim() || 'Please help me write one.'}`,
        ].join('\n'),
      },
    });
  };

  const handleBulkEnquiry = (event) => {
    event.preventDefault();
    const quantity = Number(bulkQuantity);
    if (!Number.isInteger(quantity) || quantity < 1) return;

    navigate('/contact', {
      state: {
        prefillSubject: 'Bulk gifting',
        prefillMessage: `I would like a quantity-based quote for ${quantity} return gifts.`,
      },
    });
  };

  const handleCategorySelect = (categoryId) => {
    if (categoryId === 'farewell-gifts') {
      navigate('/farewell-gifts');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (categoryId === 'return-gifts') {
      navigate('/combos');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSelectedCategoryId(categoryId);
    productSectionRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <div id="top" className="min-h-screen bg-[#F4F9FF] text-[#153B60]">
      <header className="fixed inset-x-0 top-0 z-40 bg-[#153B60] shadow-[0_10px_35px_rgba(10,35,55,0.18)]">
        <div className="border-b border-white/10 bg-[#102D44] px-3 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-white sm:text-[11px] sm:tracking-[0.28em]">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-2">
            <span className="text-[#EAF7FF]">Luxury gifting for every celebration</span>
            <a href={isAnniversaryCategory ? '#category-gifts' : '#gift-categories'} className="shrink-0 rounded-full border border-white/40 bg-white/10 px-3 py-1.5 text-[9px] font-bold tracking-[0.16em] transition hover:bg-white hover:text-[#153b60] sm:tracking-[0.22em]">
              Explore
            </a>
          </div>
        </div>

        <nav className="relative mx-auto flex max-w-7xl items-center justify-between px-3 py-3 sm:px-4 sm:py-4 lg:px-8">
          <Link to="/" aria-label="Home" className="absolute left-1/2 z-10 -translate-x-1/2 shrink-0 xl:static xl:translate-x-0">
            <Logo compact />
          </Link>

          <div className="hidden items-center gap-8 xl:flex">
            {navigationLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className={`group relative text-sm font-medium tracking-[0.02em] transition hover:text-[#B9D9F5] ${link.label === 'Categories' ? 'text-[#B9D9F5]' : 'text-white'}`}
              >
                {link.label}
                <span className={`absolute -bottom-1 left-0 h-px w-full origin-left bg-[#B9D9F5] transition-transform duration-300 ${link.label === 'Categories' ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
              </Link>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1 xl:ml-0">
            <button type="button" onClick={() => setSearchOpen(true)} className="flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/10 hover:text-[#B9D9F5] sm:h-9 sm:w-9" aria-label="Search gifts">
              <Search size={19} />
            </button>
            <button type="button" onClick={() => onSetAccountOpen(true)} className="flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/10 hover:text-[#B9D9F5] sm:h-9 sm:w-9" aria-label="Open account login">
              <UserRound size={19} />
            </button>
            <button type="button" onClick={() => onSetWishlistOpen(true)} className="flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/10 hover:text-[#B9D9F5] sm:h-9 sm:w-9" aria-label="Open wishlist">
              <Heart size={19} />
            </button>
            <button type="button" onClick={() => onSetCartOpen(true)} className="relative flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/10 hover:text-[#B9D9F5] sm:h-9 sm:w-9" aria-label={`Cart, ${cartCount} items`}>
              <ShoppingBag size={19} />
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B9D9F5] px-1 text-[9px] font-semibold text-[#153b60]">{cartCount}</span>
            </button>
          </div>

          <button type="button" onClick={() => setMenuOpen((open) => !open)} className="absolute left-3 rounded-full border border-white/30 bg-white/10 p-3 text-white xl:hidden" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>

        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="border-t border-white/15 bg-[#153b60] px-4 py-5 xl:hidden"
            >
              <div className="space-y-4">
                {navigationLinks.map((link) => (
                  <Link key={link.label} to={link.to} onClick={() => setMenuOpen(false)} className="block text-base font-medium text-white">
                    {link.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <main className="pt-[112px] sm:pt-[124px]">
        <div className="sr-only">
          <h1 className="sr-only">Gifts for Every Special Moment</h1>
          <p className="sr-only">Make every celebration memorable with thoughtful and personalised gifts.</p>
        </div>

        {!isAnniversaryCategory && !isFarewellPage && !isComboPage && !isBudgetPage && (
        <>
        <section id="gift-categories" className="overflow-hidden bg-white py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="relative mb-7 flex justify-center text-center sm:mb-9">
              <div>
                <h2 className="font-display text-3xl leading-tight text-[#153B60] sm:text-4xl lg:text-5xl">Explore Gift Collections</h2>
                <div aria-hidden="true" className="relative mx-auto mt-3 flex w-24 items-center justify-center">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-[#F0D9DE]" />
                  <span className="relative bg-white px-2 text-[#D98296]">
                    <Heart size={16} strokeWidth={1.8} fill="#F9DDE4" />
                  </span>
                </div>
              </div>
              <div className="absolute right-0 top-1/2 hidden -translate-y-1/2 items-center gap-2 sm:flex">
                <button type="button" onClick={() => scrollCarousel(-1)} aria-label="Previous gift collections" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d9e8f6] bg-white text-[#153b60] transition hover:bg-[#edf6ff]">
                  <ChevronLeft size={20} />
                </button>
                <button type="button" onClick={() => scrollCarousel(1)} aria-label="Next gift collections" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d9e8f6] bg-white text-[#153b60] transition hover:bg-[#edf6ff]">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            <div className="relative">
              <div ref={carouselRef} className="gift-category-carousel-track flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-5 sm:gap-6">
                {categoryImageCards.map((category, index) => (
                  <motion.button
                    key={category.id}
                    type="button"
                    data-category-id={category.id}
                    onClick={() => handleCategorySelect(category.id)}
                    aria-pressed={selectedCategoryId === category.id}
                    aria-label={`Show ${category.displayTitle}`}
                    className={`gift-category-carousel-card group relative isolate flex w-[clamp(140px,38vw,170px)] shrink-0 snap-start flex-col overflow-hidden rounded-[20px] bg-white text-left shadow-[0_16px_40px_rgba(21,59,96,0.14)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D8B779] sm:w-[clamp(190px,25vw,260px)] sm:rounded-[24px] ${selectedCategoryId === category.id ? 'ring-2 ring-[#D8B779] ring-offset-2' : ''}`}
                    whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <span className={`relative block aspect-square w-full overflow-hidden ${category.id === 'crystal-keychain' ? 'bg-black' : 'bg-[#eff6fc]'}`}>
                      <motion.img
                        src={category.image}
                        alt=""
                        loading={index < 3 ? 'eager' : 'lazy'}
                        className={`absolute inset-0 h-full w-full ${category.id === 'crystal-keychain' ? 'object-contain' : 'object-cover'}`}
                        whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                      />
                    </span>
                    <span className="flex min-h-10 items-center justify-center px-2 py-2 text-center font-display text-sm leading-tight text-[#183B56] sm:min-h-12 sm:px-3 sm:text-lg">
                      {category.displayTitle}
                    </span>
                  </motion.button>
                ))}
              </div>
              <div className="flex justify-center gap-2 pt-1 sm:hidden">
                <button type="button" onClick={() => scrollCarousel(-1)} aria-label="Previous gift collections" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d9e8f6] bg-white text-[#153b60] shadow-sm">
                  <ChevronLeft size={18} />
                </button>
                <button type="button" onClick={() => scrollCarousel(1)} aria-label="Next gift collections" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d9e8f6] bg-white text-[#153b60] shadow-sm">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </section>

        </>
        )}

        <section ref={productSectionRef} id="category-gifts" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-12 sm:py-16 lg:px-8 lg:py-20">
          {(isAnniversaryCategory || isFarewellPage || isComboPage || isBudgetPage) && (
            <div className="mb-4">
              <Link to={isBudgetPage ? '/#featured-products' : isFarewellPage || isComboPage ? '/categories' : '/#categories'} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[#d9e8f6] bg-white px-3 py-2 text-xs font-semibold text-[#456b87] transition hover:border-[#b9d9f5] hover:bg-[#edf6ff]">
                <ArrowLeft size={15} /> Back to Categories
              </Link>
            </div>
          )}
          <div className={isAnniversaryCategory
            ? 'mb-7 flex justify-center text-center sm:mb-9'
            : 'mb-7 flex flex-col gap-5 sm:mb-9 sm:flex-row sm:items-end sm:justify-between'}>
            <div className={isAnniversaryCategory ? 'w-full' : ''}>
              {!isAnniversaryCategory && (
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7b98b0] sm:text-xs">Curated for your choice</p>
              )}
              <h2 className={`${isAnniversaryCategory ? '' : 'mt-2'} font-display text-3xl text-[#153B60] sm:text-4xl`}>
                {selectedCategory.title}
              </h2>
              {!isAnniversaryCategory && (
                <p className="mt-2 text-sm text-[#69839a]">{selectedCategory.subtitle ?? selectedCategory.description}</p>
              )}
            </div>
            {!isAnniversaryCategory && (
            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
              <p className="text-sm font-medium text-[#526f88]">
                <span className="font-semibold text-[#153b60]">{categoryProducts.length}</span> {categoryProducts.length === 1 ? 'thoughtful gift' : 'thoughtful gifts'}
              </p>
            </div>
            )}
          </div>

          {selectedCategoryId === 'hampers' ? (
            <form onSubmit={handleHamperEnquiry} className="mb-8 rounded-[26px] border border-[#D9E8F6] bg-white p-5 shadow-[0_14px_38px_rgba(21,59,96,0.06)] sm:p-7">
              <div className="mb-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7B98B0]">Made around your favourites</p>
                <h3 className="mt-2 font-display text-2xl text-[#153B60]">Build Your Own Hamper</h3>
                <p className="mt-2 text-sm leading-6 text-[#69839A]">Choose gifts, packaging, a greeting card, and the message you want us to include.</p>
              </div>

              <fieldset>
                <legend className="mb-3 text-sm font-semibold text-[#234B6B]">Choose hamper items</legend>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {categoryProducts.slice(0, 9).map((product) => (
                    <label key={product.id} className="flex items-start gap-3 rounded-xl border border-[#E2EAF0] bg-[#F8FBFE] p-3 text-sm text-[#456B87]">
                      <input
                        type="checkbox"
                        checked={hamperItemIds.includes(product.id)}
                        onChange={(event) => {
                          setHamperError('');
                          setHamperItemIds((current) => event.target.checked
                            ? [...current, product.id]
                            : current.filter((id) => id !== product.id));
                        }}
                        className="mt-1 accent-[#153B60]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-[#153B60]">{product.name}</span>
                        <span className="mt-1 block">₹{product.price.toLocaleString('en-IN')}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-[#234B6B]">
                  Packaging
                  <select value={hamperPackaging} onChange={(event) => setHamperPackaging(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-[#D5E1EA] bg-white px-3 text-sm text-[#153B60]">
                    <option>Blue gift box</option>
                    <option>Premium hamper basket</option>
                    <option>Reusable keepsake box</option>
                  </select>
                </label>
                <label className="text-sm font-medium text-[#234B6B]">
                  Greeting card
                  <select value={hamperCard} onChange={(event) => setHamperCard(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-[#D5E1EA] bg-white px-3 text-sm text-[#153B60]">
                    <option>Thank-you card</option>
                    <option>Birthday card</option>
                    <option>Anniversary card</option>
                    <option>Blank card</option>
                  </select>
                </label>
              </div>

              <label className="mt-4 block text-sm font-medium text-[#234B6B]">
                Personal message
                <textarea value={hamperMessage} onChange={(event) => setHamperMessage(event.target.value)} maxLength={300} rows={3} className="mt-2 w-full resize-y rounded-xl border border-[#D5E1EA] bg-white px-4 py-3 text-sm text-[#153B60] outline-none focus:border-[#4A8DB6]" placeholder="Write a short message for the recipient" />
              </label>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#526F88]">
                  {selectedHamperProducts.length} items selected
                  {selectedHamperProducts.length ? ` · Items total ₹${hamperTotal.toLocaleString('en-IN')}` : ''}
                </p>
                <button type="submit" className="min-h-11 rounded-full bg-[#153B60] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#214D73]">
                  Enquire about this hamper
                </button>
              </div>
              {hamperError ? <p role="alert" className="mt-3 text-sm text-[#9C3D35]">{hamperError}</p> : null}
            </form>
          ) : null}

          {categoryProducts.length ? (
            <>
              <div className={`grid gap-3 sm:gap-5 ${isAnniversaryCategory ? 'grid-cols-2' : 'sm:grid-cols-2'} lg:grid-cols-3 xl:grid-cols-4`}>
                {categoryProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={onToggleWishlist}
                    onAddToBag={onAddToBag}
                    onBuyNow={onBuyNow}
                    onViewProduct={isAnniversaryCategory ? onPersonalizeProduct : onViewProduct}
                    isFarewellPage={isFarewellPage}
                    onCustomizeProduct={(customProduct) => {
                      navigate(`/personalized/${customProduct.id}`);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onZoomProduct={setZoomedProduct}
                    prefersReducedMotion={prefersReducedMotion}
                    compact={isAnniversaryCategory}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-[30px] border border-dashed border-[#b9d9f5] bg-white px-6 py-14 text-center shadow-[0_18px_50px_rgba(21,59,96,0.05)]">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#edf6ff] text-[#153b60]">
                <Sparkles size={22} />
              </span>
              <h3 className="mt-5 font-display text-2xl text-[#153b60]">
                {isBudgetPage ? 'No available gifts in this price range' : 'A special gift is on its way'}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#69839a]">
                {isBudgetPage
                  ? 'Try another price range or browse all gifts. We only show products that are currently available.'
                  : 'We are curating this gift collection. Please explore another category while we prepare something thoughtful.'}
              </p>
            </div>
          )}

          {selectedCategoryId === 'farewell-gifts' ? (
            <div className="mt-8 rounded-[26px] border border-[#D9E8F6] bg-white p-5 shadow-[0_14px_38px_rgba(21,59,96,0.06)] sm:p-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7B98B0]">A thoughtful goodbye</p>
                  <h3 className="mt-2 font-display text-2xl text-[#153B60]">Farewell gifts for every next chapter</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {farewellAudiences.map((audience) => (
                      <span key={audience} className="rounded-full border border-[#D9E8F6] bg-[#F7FBFF] px-3 py-1.5 text-xs text-[#456B87]">{audience}</span>
                    ))}
                  </div>
                </div>
                <Link
                  to="/contact"
                  state={{ prefillSubject: 'Bulk gifting', prefillMessage: 'I would like to enquire about bulk farewell gifts.' }}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-[#153B60] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#214D73]"
                >
                  Bulk order enquiry
                </Link>
              </div>
            </div>
          ) : null}

          {selectedCategoryId === 'return-gifts' ? (
            <div className="mt-8 rounded-[26px] border border-[#D9E8F6] bg-white p-5 shadow-[0_14px_38px_rgba(21,59,96,0.06)] sm:p-7">
              <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7B98B0]">For every guest list</p>
                  <h3 className="mt-2 font-display text-2xl text-[#153B60]">Return gifts in quantities that suit your event</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {returnGiftOccasions.map((occasion) => (
                      <span key={occasion} className="rounded-full border border-[#D9E8F6] bg-[#F7FBFF] px-3 py-1.5 text-xs text-[#456B87]">{occasion} Return Gifts</span>
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-6 text-[#69839A]">Quantity-based pricing and minimum order quantity are confirmed with our team before you place a bulk order.</p>
                </div>
                <form onSubmit={handleBulkEnquiry} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <label className="text-sm font-medium text-[#234B6B]">
                    Quantity
                    <input type="number" min="1" step="1" required value={bulkQuantity} onChange={(event) => setBulkQuantity(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-[#D5E1EA] bg-white px-3 text-[#153B60] sm:w-28" />
                  </label>
                  <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#153B60] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#214D73]">
                    Request bulk quote
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </section>
      </main>

      <footer id="contact" className="border-t border-[#153b60] bg-[#102D44] text-[#EAF7FC]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.8fr_0.8fr_1.1fr] lg:px-8">
          <div>
            <Logo />
            <p className="mt-6 max-w-xs text-sm leading-7 text-[#cfe0eb]">
              Thoughtful gifting for life&apos;s most meaningful moments — made to feel personal, warm, and beautifully memorable.
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B9D9F5]">Shop</p>
            <ul className="mt-5 space-y-3 text-sm text-[#EAF7FC]">
              <li><Link to="/categories#gift-categories">Gift Categories</Link></li>
              <li><Link to="/#featured-products">Shop All Gifts</Link></li>
              <li><Link to="/#featured-products">Personalised Gifts</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B9D9F5]">Support</p>
            <ul className="mt-5 space-y-3 text-sm text-[#EAF7FC]">
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/write-review">Write a Review</Link></li>
              <li><a href="#top">Back to top</a></li>
            </ul>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B9D9F5]">Contact</p>
            <ul className="mt-5 space-y-3 text-sm text-[#EAF7FC]">
              <li>{contactConfig.email || 'Business email not configured'}</li>
              <li>{contactConfig.phone || 'Business phone not configured'}</li>
              <li>{contactConfig.address || 'Shop address not configured'}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/15 py-5">
          <p className="text-center text-xs text-[#cfe0eb] sm:text-sm">© 2026 Lina&apos;s Mr &amp; Mrs Gifts. All rights reserved.</p>
        </div>
      </footer>

      <SearchOverlay
        isOpen={searchOpen}
        query={searchTerm}
        setQuery={setSearchTerm}
        results={searchResults}
        onClose={() => setSearchOpen(false)}
        onQuickView={(product) => onViewProduct({ ...product, image: getProductImage(product) })}
        onPersonalize={onPersonalizeProduct}
        onAddToBag={onAddToBag}
      />
      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        onClose={() => onSetCartOpen(false)}
        onUpdateQuantity={onUpdateQuantity}
        onRemoveItem={onRemoveItem}
        onCheckout={onCheckout}
      />
      <WishlistDrawer
        isOpen={wishlistOpen}
        items={displayWishlistProducts}
        onClose={() => onSetWishlistOpen(false)}
        onRemove={onToggleWishlist}
        onAddToBag={onAddToBag}
        onPersonalize={onPersonalizeProduct}
      />
      <AnimatePresence>
        {zoomedProduct && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${zoomedProduct.name} image preview`}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedProduct(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#102D44]/90 p-4"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.86, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-white p-3 shadow-2xl sm:rounded-3xl sm:p-5"
            >
              <button
                type="button"
                onClick={() => setZoomedProduct(null)}
                aria-label="Close image preview"
                className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#153B60] shadow"
              >
                <X size={18} />
              </button>
              <img src={getProductImage(zoomedProduct)} alt={zoomedProduct.name} className="max-h-[70svh] w-full rounded-xl object-contain object-center sm:rounded-2xl" />
              <div className="flex items-center justify-between gap-3 px-1 pt-3">
                <div className="min-w-0">
                  <h2 className="line-clamp-2 font-display text-base text-[#153B60] sm:text-xl">{zoomedProduct.name}</h2>
                  <p className="mt-1 text-sm font-semibold text-[#153B60]">₹{zoomedProduct.price.toLocaleString('en-IN')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const productToView = zoomedProduct;
                    setZoomedProduct(null);
                    onPersonalizeProduct(productToView);
                  }}
                  className="shrink-0 rounded-full bg-[#153B60] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#214D73]"
                >
                  View product
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <QuickViewModal
        product={selectedProduct}
        onClose={onCloseProduct}
        onAddToBag={onAddToBag}
        onCustomizeProduct={(customProduct) => {
          onCloseProduct();
          navigate(`/personalized/${customProduct.id}`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
      <AccountAuthModal isOpen={accountOpen} onClose={() => onSetAccountOpen(false)} />
    </div>
  );
}

export default CategoriesPage;
