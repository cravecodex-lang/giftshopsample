import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  BriefcaseBusiness,
  Camera,
  Check,
  Eye,
  Heart,
  Mail,
  Menu,
  MessageCircle,
  MessageCircleHeart,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  TrendingUp,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { siInstagram, siWhatsapp, siYoutube } from 'simple-icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AccountAuthModal from '../components/AccountAuthModal';
import BestSellersCarousel from '../components/BestSellersCarousel';
import CartDrawer from '../components/CartDrawer';
import ProductCard from '../components/ProductCard';
import ContactPage from './ContactPage';
import CategoriesPage from './CategoriesPage';
import CheckoutPage from './CheckoutPage';
import Logo from '../components/Logo';
import PersonalizeModal from '../components/PersonalizeModal';
import PersonalizedGiftsContent from '../components/PersonalizedGiftsContent';
import ProductCatalogue from '../components/ProductCatalogue';
import QuickViewModal from '../components/QuickViewModal';
import SearchOverlay from '../components/SearchOverlay';
import WishlistDrawer from '../components/WishlistDrawer';
import { products, testimonials } from '../data/mockData';
import { bestSellingProducts } from '../data/bestSellingProducts';
import { ourCollectionProducts } from '../data/ourCollectionProducts';
import { categoryProductIds, giftCategories } from '../data/giftCategories';
import { contactConfig, gmailComposeUrl } from '../data/contactConfig';
import { personalizedProducts } from '../data/personalizedData';
import { categoryOnlyProducts } from '../data/categoryOnlyProducts';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Categories', href: '/categories' },
  { label: 'New Arrivals', href: '/new-arrivals' },
  { label: 'Relationship', href: '/personalized#personalized-products' },
  { label: 'Farewell Gifts', href: '/farewell-gifts' },
  { label: 'Hampers', href: '/categories?category=hampers#gift-categories' },
  { label: 'Return Gifts', href: '/combos' },
  { label: 'Contact Us', href: '/contact' },
];

const safeSocialUrl = (value, hosts) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && hosts.includes(url.hostname) ? url.toString() : '';
  } catch {
    return '';
  }
};

function SimpleBrandIcon({ icon, size = 27, useInstagramGradient = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={useInstagramGradient ? 'url(#social-instagram-gradient)' : `#${icon.hex}`}
      aria-hidden="true"
      focusable="false"
    >
      {useInstagramGradient && (
        <defs>
          <linearGradient id="social-instagram-gradient" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#FEDA75" />
            <stop offset="0.28" stopColor="#FA7E1E" />
            <stop offset="0.58" stopColor="#D62976" />
            <stop offset="0.8" stopColor="#962FBF" />
            <stop offset="1" stopColor="#4F5BD5" />
          </linearGradient>
        </defs>
      )}
      <path d={icon.path} />
    </svg>
  );
}

const giftSceneVariants = {
  hidden: { opacity: 0, scale: 0.94, y: 16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

const giftBoxVariants = {
  hidden: { opacity: 0, scale: 0.94, y: 18 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
  },
};

const giftLidVariants = {
  hidden: { y: 0, rotateX: 0 },
  visible: {
    y: -24,
    rotateX: -9,
    transition: { duration: 0.8, delay: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

const giftItemVariants = {
  hidden: { opacity: 0, y: 48, scale: 0.88 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 105, damping: 17 },
  },
};

const giftItemsVariants = {
  hidden: {},
  visible: { transition: { delayChildren: 1.35, staggerChildren: 0.24 } },
};

const giftDetailVariants = {
  hidden: { opacity: 0, scale: 0.65, y: 8 },
  visible: (delay) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

const heroCategories = [
  { id: 'anniversary', title: 'Anniversary Gifts', subtitle: 'Celebrate a love that keeps growing.', image: '/category-anniversary.png', productIds: ['flower-bouquet', 'photo-frame', 'candle-set', 'luxury-hamper', 'chocolate-box'] },
  { id: 'wedding', title: 'Wedding Gifts', subtitle: 'For the beginning of forever.', image: '/category-wedding.png', productIds: ['luxury-hamper', 'flower-bouquet', 'photo-frame', 'candle-set', 'name-gift'] },
  { id: 'farewell-gifts', title: 'Farewell Gifts', subtitle: 'A thoughtful goodbye, kept close.', image: '/category-wedding.png', productIds: ['luxury-hamper', 'photo-frame', 'name-gift', 'chocolate-box'] },
  { id: 'women', title: 'Women Gifts', subtitle: 'Beautifully thoughtful gifts for her.', image: '/category-women.png', productIds: ['photo-frame', 'flower-bouquet', 'name-gift', 'candle-set', 'luxury-hamper'] },
  { id: 'boys', title: 'Boys Gifts', subtitle: 'Fun surprises for the boys in your life.', image: '/category-boys.png', productIds: ['teddy-bear', 'birthday-box', 'chocolate-box', 'name-gift'] },
  { id: 'kids', title: 'Kids Gifts', subtitle: 'Little gifts for big smiles.', image: '/category-kids.png', productIds: ['teddy-bear', 'birthday-box', 'chocolate-box'] },
  { id: 'return-gifts', title: 'Return Gifts', subtitle: 'Thank your guests with thoughtful return gifts.', image: '/category-return-gifts.png', productIds: ['customised-temperature-bottle', 'combo-steel-bottle-metal-key-pen', 'personalised-vacuum-flask-set', 'customised-phone-stand', 'teddys-combo'] },
  { id: 'hampers', title: 'Hampers', subtitle: 'A little of everything, beautifully packed.', image: '/category-hampers.png', productIds: ['luxury-hamper', 'birthday-box', 'chocolate-box', 'flower-bouquet'] },
];

const budgetRanges = [
  { id: 'under-99', label: 'Under', amount: 99, min: 0, max: 99 },
  { id: '100-299', label: '₹100 – ₹299', amount: null, min: 100, max: 299 },
  { id: '300-599', label: '₹300 – ₹599', amount: null, min: 300, max: 599 },
];

const giftFinderSteps = [
  {
    key: 'recipient',
    shortLabel: 'Who it\'s for',
    title: 'Who are you shopping for?',
    options: [
      { value: 'Partner', label: 'Partner', icon: Heart },
      { value: 'Mother', label: 'Mother', icon: Baby },
      { value: 'Father', label: 'Father', icon: UserRound },
      { value: 'Friend', label: 'Friend', icon: Users },
      { value: 'Colleague', label: 'Colleague', icon: BriefcaseBusiness },
      { value: 'Someone Special', label: 'Someone Special', icon: Sparkles },
    ],
  },
  {
    key: 'occasion',
    shortLabel: 'Occasion',
    title: 'What is the occasion?',
    options: [
      { value: 'Birthday', label: 'Birthday' },
      { value: 'Anniversary', label: 'Anniversary' },
      { value: 'Wedding', label: 'Wedding' },
      { value: 'Farewell', label: 'Farewell' },
      { value: 'Valentine\'s Day', label: 'Valentine\'s Day' },
      { value: 'Just Because', label: 'Just Because' },
    ],
  },
  {
    key: 'budget',
    shortLabel: 'Budget',
    title: 'What is your budget?',
    options: [
      { value: 'Under ₹199', label: 'Under ₹199', min: 0, max: 199 },
      { value: '₹200–₹500', label: '₹200–₹500', min: 200, max: 500 },
      { value: '₹500–₹1,000', label: '₹500–₹1,000', min: 500, max: 1000 },
      { value: '₹1,000–₹2,000', label: '₹1,000–₹2,000', min: 1000, max: 2000 },
      { value: 'Above ₹2,000', label: 'Above ₹2,000', min: 2001, max: 99999 },
    ],
  },
  {
    key: 'preference',
    shortLabel: 'Preferences',
    title: 'What type of gift do you prefer?',
    options: [
      { value: 'Personalised', label: 'Personalised' },
      { value: 'Cute & Adorable', label: 'Cute & Adorable' },
      { value: 'Luxury & Premium', label: 'Luxury & Premium' },
      { value: 'Surprise Gift Box', label: 'Surprise Gift Box' },
      { value: 'Anything Special', label: 'Anything Special' },
    ],
  },
];

const recipientKeywords = {
  Partner: ['luxury', 'flowers', 'gift hamper', 'chocolate', 'personalised', 'love'],
  Mother: ['personalised', 'photo', 'frame', 'flower', 'candle', 'teddy', 'soft'],
  Father: ['luxury', 'hamper', 'gift hamper', 'premium', 'candle', 'personalised'],
  Friend: ['flowers', 'chocolate', 'gift hamper', 'teddy', 'candle', 'personalised'],
  Colleague: ['gift hamper', 'chocolate', 'premium', 'candle', 'luxury', 'box'],
  'Someone Special': ['personalised', 'luxury', 'gift hamper', 'flowers', 'name', 'surprise'],
};

const occasionKeywords = {
  Birthday: ['birthday', 'sweet', 'chocolate', 'gift hamper', 'bouquet', 'personalised'],
  Anniversary: ['anniversary', 'personalised', 'flower', 'hamper', 'luxury', 'photo'],
  Wedding: ['wedding', 'personalised', 'hampers', 'luxury', 'photo', 'gift'],
  Farewell: ['farewell', 'gift hamper', 'personalised', 'candle', 'chocolate', 'box'],
  "Valentine's Day": ['valentine', 'flower', 'love', 'gift hamper', 'chocolate', 'personalised'],
  'Just Because': ['just', 'gift hamper', 'personalised', 'teddy', 'luxury', 'sweet'],
};

const preferenceKeywords = {
  Personalised: ['personalised', 'photo', 'name', 'frame', 'custom'],
  'Cute & Adorable': ['teddy', 'soft', 'cute', 'bear', 'candle', 'gift'],
  'Luxury & Premium': ['luxury', 'premium', 'hamper', 'flower', 'gift hamper'],
  'Surprise Gift Box': ['gift hamper', 'box', 'surprise', 'luxury', 'sweet'],
  'Anything Special': ['gift', 'personalised', 'luxury', 'premium', 'surprise'],
};

const collectionProducts = heroCategories.slice(0, 4).map((category, index) => ({
  ...products[index],
  id: `collection-${index}`,
  name: category.title,
  category: category.title,
  image: category.image,
}));

const whatsappNumber = contactConfig.whatsapp;

function PremiumGiftFinder({ products, onAddToBag, onViewProduct }) {
  const prefersReducedMotion = useReducedMotion();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({
    recipient: null,
    occasion: null,
    budget: null,
    preference: null,
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const currentStepConfig = giftFinderSteps[currentStep];
  const currentSelection = answers[currentStepConfig.key];

  const recommendedProducts = useMemo(() => {
    if (!isSubmitted) return [];

    const { recipient, occasion, budget, preference } = answers;
    const criteria = [];
    if (recipient) criteria.push((product) => recipientKeywords[recipient]?.some((key) => `${product.name} ${product.category}`.toLowerCase().includes(key)));
    if (occasion) criteria.push((product) => occasionKeywords[occasion]?.some((key) => `${product.name} ${product.category}`.toLowerCase().includes(key)));
    if (preference) criteria.push((product) => preferenceKeywords[preference]?.some((key) => `${product.name} ${product.category}`.toLowerCase().includes(key)));
    const budgetOption = budget ? giftFinderSteps[2].options.find((option) => option.value === budget) : null;
    if (budgetOption) criteria.push((product) => product.price >= budgetOption.min && product.price <= budgetOption.max);
    if (!criteria.length) return products;

    const score = (product) => criteria.filter((matches) => matches(product)).length;
    const normalizedProducts = products.filter((product) => score(product) >= Math.min(2, criteria.length));

    if (normalizedProducts.length) return normalizedProducts;

    return products.filter((product) => score(product) >= 1);
  }, [answers, isSubmitted, products]);

  const handleSelection = (value) => {
    setAnswers((current) => ({
      ...current,
      [currentStepConfig.key]: value,
    }));
  };

  const handleNext = () => {
    if (currentStep < giftFinderSteps.length - 1) {
      setCurrentStep((step) => step + 1);
      return;
    }
    setIsSubmitted(true);
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((step) => step - 1);
    }
  };

  const resetFinder = () => {
    setCurrentStep(0);
    setAnswers({ recipient: null, occasion: null, budget: null, preference: null });
    setIsSubmitted(false);
  };

  const currentStepIndex = currentStep + 1;
  const stepOptions = currentStepConfig.options;
  const isFinalStep = currentStep === giftFinderSteps.length - 1;

  return (
    <section className="relative mx-auto mt-6 w-full max-w-[1400px] px-3 sm:px-4 lg:px-6">
      <style>{`
        .gift-finder-shell {
          background: linear-gradient(135deg, #e5f3ff 0%, #d6eafb 48%, #eaf5ff 100%);
          border: 1px solid rgba(69, 133, 190, 0.28);
          box-shadow: 0 28px 80px rgba(21, 59, 96, 0.15), 0 0 0 6px rgba(135, 206, 235, 0.1);
        }
        .gift-finder-visual {
          position: relative;
          background: linear-gradient(180deg, #c2e2ff 0%, #b7dff8 100%);
          overflow: hidden;
          border-radius: 32px 0 0 32px;
        }
        .gift-finder-visual::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 60% 15%, rgba(255,255,255,0.6), rgba(255,255,255,0) 32%);
        }
        .gift-finder-ribbon {
          position: absolute;
          width: 220px;
          height: 26px;
          border-radius: 999px;
          background: linear-gradient(90deg, rgba(255,255,255,0.85) 0%, rgba(122,193,255,0.9) 30%, rgba(76,144,214,0.9) 100%);
          box-shadow: 0 12px 30px rgba(36, 90, 156, 0.18);
          transform-origin: center;
        }
        .gift-finder-ribbon--one {
          left: 8%;
          top: 12%;
          transform: rotate(25deg) skewX(18deg);
        }
        .gift-finder-ribbon--two {
          right: 10%;
          top: 24%;
          transform: rotate(-22deg) skewX(-18deg);
        }
        .gift-finder-ribbon--three {
          left: 20%;
          bottom: 18%;
          transform: rotate(-27deg) skewX(-20deg);
        }
        .gift-finder-box {
          position: absolute;
          left: 50%;
          bottom: 88px;
          transform: translateX(-50%);
          width: min(69%, 460px);
          aspect-ratio: 1.35;
          border-radius: 18px 18px 12px 12px;
          background: linear-gradient(132deg, rgba(183,223,248,0.96) 0%, rgba(118,177,232,0.95) 42%, rgba(70,131,201,0.96) 100%);
          border: 2px solid rgba(255,255,255,0.76);
          box-shadow: 0 26px 40px rgba(30, 82, 143, 0.18), inset -10px -7px 26px rgba(28,91,164,0.28), inset 12px 8px 18px rgba(255,255,255,0.12);
        }
        .gift-finder-box::before,
        .gift-finder-box::after {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
        }
        .gift-finder-box::before {
          background: linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 35%, rgba(255,255,255,0.12) 100%);
          clip-path: polygon(0 0, 100% 0, 100% 22%, 0 22%);
        }
        .gift-finder-box::after {
          background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.32) 45%, rgba(255,255,255,0) 100%);
          clip-path: polygon(0 22%, 100% 22%, 100% 28%, 0 28%);
          opacity: 0.7;
        }
        .gift-finder-lid {
          position: absolute;
          left: 50%;
          bottom: 166px;
          transform: translateX(-50%) rotate(-6deg);
          width: min(72%, 500px);
          height: 84px;
          border-radius: 18px 18px 12px 12px;
          background: linear-gradient(120deg, rgba(184, 222, 249, 0.96) 0%, rgba(138,185,232,0.96) 28%, rgba(72,130,196,0.96) 100%);
          border: 2px solid rgba(255,255,255,0.7);
          box-shadow: inset -8px -8px 16px rgba(31, 93, 166, 0.2), 0 14px 24px rgba(30, 82, 143, 0.12);
        }
        .gift-finder-lid::before {
          content: '';
          position: absolute;
          left: 50%;
          top: -26px;
          width: 18px;
          height: 72px;
          transform: translateX(-50%);
          border-radius: 999px;
          background: linear-gradient(180deg, #f4d583 0%, #d7b16c 40%, #af8d54 100%);
          box-shadow: 0 0 0 4px rgba(255,255,255,0.18);
        }
        .gift-finder-lid::after {
          content: '';
          position: absolute;
          left: 50%;
          top: -18px;
          width: 80%;
          height: 18px;
          transform: translateX(-50%);
          border-radius: 999px;
          background: linear-gradient(90deg, rgba(255,255,255,0.86), rgba(255,255,255,0.3), rgba(255,255,255,0.86));
          opacity: 0.75;
        }
        .gift-finder-ribbon-band {
          position: absolute;
          left: 50%;
          top: 0;
          width: 16px;
          height: 100%;
          transform: translateX(-50%);
          border-radius: 999px;
          background: linear-gradient(180deg, #f5d887 0%, #d1aa63 45%, #b68736 100%);
          box-shadow: 0 0 0 6px rgba(255,255,255,0.18);
        }
        .gift-finder-ribbon-band::before,
        .gift-finder-ribbon-band::after {
          content: '';
          position: absolute;
          top: 12px;
          width: 132px;
          height: 18px;
          background: linear-gradient(90deg, rgba(190,227,255,0.9), rgba(119,181,234,0.9));
          border-radius: 999px;
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08);
        }
        .gift-finder-ribbon-band::before {
          left: -112px;
          transform: rotate(28deg);
        }
        .gift-finder-ribbon-band::after {
          right: -112px;
          transform: rotate(-28deg);
        }
        .gift-finder-standing {
          position: absolute;
          left: 50%;
          bottom: 50px;
          transform: translateX(-50%);
          width: min(72%, 420px);
          height: 94px;
          border-radius: 26px 26px 36px 36px;
          background: linear-gradient(180deg, rgba(255,255,255,0.24), rgba(255,255,255,0.04));
          border: 1px solid rgba(255,255,255,0.24);
          box-shadow: inset 0 14px 20px rgba(255,255,255,0.14), 0 10px 24px rgba(39,81,122,0.08);
        }
        .gift-finder-shimmer {
          position: absolute;
          left: 50%;
          bottom: 188px;
          transform: translateX(-50%);
          width: min(62%, 300px);
          height: 110px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.3) 30%, rgba(255,255,255,0) 70%);
          filter: blur(8px);
          opacity: 0.8;
        }
        .gift-finder-badge {
          position: absolute;
          bottom: 10px;
          left: 25px;
          display: grid;
          gap: 6px;
          padding: 8px 10px;
          border-radius: 14px;
          background: rgba(255,255,255,0.22);
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.18);
          backdrop-filter: blur(10px);
        }
        .gift-finder-mini-box {
          position: absolute;
          width: clamp(52px, 8vw, 88px);
          aspect-ratio: 1;
          border-radius: 12px;
          background: linear-gradient(135deg, #e7f4ff 0%, #c0dffb 45%, #a9d2f4 100%);
          border: 2px solid rgba(255,255,255,0.8);
          box-shadow: 0 16px 28px rgba(30, 82, 143, 0.16);
        }
        .gift-finder-mini-box::before {
          content: '';
          position: absolute;
          inset: 18% 18%;
          border-radius: 8px;
          background: linear-gradient(90deg, rgba(255,255,255,0.9), rgba(255,255,255,0.2), rgba(255,255,255,0.9));
          opacity: 0.7;
        }
        .gift-finder-mini-box::after {
          content: '';
          position: absolute;
          left: 50%;
          top: 0;
          width: 12px;
          height: 100%;
          transform: translateX(-50%);
          border-radius: 999px;
          background: linear-gradient(180deg, #f2d27a 0%, #d4ad5c 100%);
        }
        .gift-finder-mini-box .gift-finder-mini-box__lid {
          position: absolute;
          left: 50%;
          top: -10px;
          transform: translateX(-50%);
          width: 110%;
          height: 12px;
          border-radius: 999px;
          background: linear-gradient(90deg, #f2d27a 0%, #d2a95d 100%);
        }
        .gift-finder-mini-box .gift-finder-mini-box__lid::before,
        .gift-finder-mini-box .gift-finder-mini-box__lid::after {
          content: '';
          position: absolute;
          top: 8px;
          width: 54%;
          height: 10px;
          border-radius: 999px;
          background: rgba(110, 175, 244, 0.9);
        }
        .gift-finder-mini-box .gift-finder-mini-box__lid::before { left: -12%; transform: rotate(32deg); }
        .gift-finder-mini-box .gift-finder-mini-box__lid::after { right: -12%; transform: rotate(-32deg); }
        .gift-finder-card {
          background: rgba(255,255,255,0.82);
          border: 1px solid rgba(93,151,202,0.2);
          backdrop-filter: blur(18px);
        }
        .gift-finder-option {
          transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease, background 180ms ease;
        }
        .gift-finder-option:hover {
          transform: translateY(-1px);
        }
        .gift-finder-option--selected {
          border-color: rgba(116, 170, 233, 0.95) !important;
          background: rgba(196, 225, 249, 0.38);
          box-shadow: 0 18px 32px rgba(68, 116, 173, 0.12);
        }
        @media (max-width: 1023px) {
          .gift-finder-visual {
            border-radius: 32px 32px 0 0;
          }
        }
      `}</style>

      <h2 className="mb-5 text-center font-display text-3xl font-semibold text-[#153b60] sm:text-4xl">
        Find a Perfect Gift
      </h2>
      <div className="gift-finder-shell relative overflow-hidden rounded-[34px] bg-[#edf8ff]">
        <div className="grid">
          <div className="gift-finder-card relative flex min-h-[380px] items-center justify-center p-3 sm:min-h-[500px] sm:p-6 lg:p-8">
            <div className="w-full max-w-[760px] rounded-[28px] border border-[#bcd8ef] bg-white/90 p-4 shadow-[0_24px_65px_rgba(21,59,96,0.14)] backdrop-blur-md sm:p-6 lg:p-7">
              <div className="mb-6 flex items-center justify-between gap-3">
                <div className="flex w-full items-center justify-between gap-2">
                  {[...Array(giftFinderSteps.length)].map((_, index) => {
                    const isActive = currentStep === index;
                    const isComplete = index < currentStep || (isSubmitted && index === giftFinderSteps.length - 1);
                    return (
                      <div key={`step-${index}`} className="flex flex-1 items-center justify-center">
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentStep(index);
                            setIsSubmitted(false);
                          }}
                          aria-label={`Go to step ${index + 1}: ${giftFinderSteps[index].shortLabel}`}
                          aria-current={isActive ? 'step' : undefined}
                          className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#87bce7] ${isActive || isComplete ? 'border-[#87bce7] bg-[#eaf6ff] text-[#153b60]' : 'border-[#d9e7f5] bg-[#f4f8fb] text-[#7d8fa5]'}`}
                        >
                          {index + 1}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mb-6 grid grid-cols-4 gap-1 text-center text-[9px] font-medium leading-tight text-[#6a7c8b] sm:gap-2 sm:text-xs">
                {giftFinderSteps.map((step, index) => (
                  <div key={step.key} className={`rounded-full px-2 py-1.5 ${currentStep === index ? 'bg-[#edf7ff] text-[#153b60]' : 'bg-transparent'}`}>
                    {step.shortLabel}
                  </div>
                ))}
              </div>

              {!isSubmitted ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStepConfig.key}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.26, ease: 'easeOut' }}
                    className="space-y-5"
                  >
                    <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8aa8c5]">
                      Step {currentStepIndex} of {giftFinderSteps.length}
                    </div>
                    <h3 className="max-w-[14ch] font-display text-3xl leading-[1.02] text-[#153b60] sm:text-[2.6rem]">
                      {currentStepConfig.title}
                    </h3>

                    <div className="mb-1 flex items-center gap-2 text-sm text-[#4f6478]">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#87bce7] bg-[#edf6ff] text-[#153b60]">
                        ✓
                      </span>
                      <span>This helps us find the perfect match</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {stepOptions.map((option) => {
                        const selected = currentSelection === option.value;
                        const Icon = option.icon;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => handleSelection(option.value)}
                            className={`gift-finder-option relative flex min-h-[82px] flex-col items-center justify-center rounded-[22px] border p-4 text-center ${selected ? 'gift-finder-option--selected border-[#87bce7] bg-[#edf7ff]' : 'border-[#dfeaf7] bg-[#ffffff]'}`}
                          >
                            {selected ? (
                              <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#153b60] text-white shadow-sm">
                                <Check size={14} />
                              </span>
                            ) : null}
                            {Icon ? (
                              <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border ${selected ? 'border-[#87bce7] bg-[#dfeeff] text-[#153b60]' : 'border-[#dfeaf7] bg-[#f5faff] text-[#153b60]'}`}>
                                <Icon size={24} />
                              </div>
                            ) : null}
                            <span className={`font-medium ${selected ? 'text-[#153b60]' : 'text-[#183b56]'}`}>
                              {option.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      {currentStep > 0 && (
                        <button
                          type="button"
                          onClick={handleBack}
                          className="inline-flex items-center gap-2 rounded-full border border-[#dfeaf7] bg-[#f9fbff] px-4 py-3 text-sm font-semibold text-[#183b56] transition hover:bg-[#eef7ff]"
                        >
                          <ArrowLeft size={15} />
                          Back
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleNext}
                        className="ml-auto inline-flex min-h-11 w-full max-w-[190px] items-center justify-center gap-1.5 rounded-full bg-[#153b60] px-3 py-2 text-xs font-semibold text-white shadow-[0_18px_40px_rgba(21,59,96,0.18)] transition hover:bg-[#0f2d49] sm:max-w-[210px] sm:gap-2 sm:px-5 sm:py-3 sm:text-sm"
                      >
                        {isFinalStep ? (
                          <>
                            <span className="sm:hidden">Find My Gift</span>
                            <span className="hidden sm:inline">Find My Perfect Gift</span>
                          </>
                        ) : 'Continue'}
                        <ArrowRight size={14} className="shrink-0 sm:h-4 sm:w-4" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8aa8c5]">Your picks</p>
                      <h3 className="mt-2 font-display text-3xl leading-tight text-[#153b60]">Gift Match</h3>
                    </div>
                    <button
                      type="button"
                      onClick={resetFinder}
                      className="rounded-full border border-[#dfeaf7] bg-[#f7fbff] px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#153b60] transition hover:bg-[#edf6ff]"
                    >
                      Reset
                    </button>
                  </div>

                  <div className="rounded-[22px] border border-[#dfeaf7] bg-[#f7fbff] p-3 text-sm text-[#49637d]">
                    {answers.recipient || 'Skipped'} · {answers.occasion || 'Skipped'} · {answers.budget || 'Skipped'} · {answers.preference || 'Skipped'}
                  </div>

                  {recommendedProducts.length ? (
                    <div className="grid max-h-[min(64vh,640px)] gap-2 overflow-y-auto overscroll-contain pr-2 sm:max-h-[min(76vh,800px)] sm:grid-cols-2 sm:gap-3">
                      {recommendedProducts.map((product) => (
                        <article key={product.id} className="overflow-hidden rounded-[22px] border border-[#dfeaf7] bg-white shadow-[0_12px_32px_rgba(21,59,96,0.05)]">
                          <img src={product.image} alt={product.name} className="h-24 w-full object-cover sm:h-32" />
                          <div className="space-y-2 p-3 sm:space-y-3 sm:p-3.5">
                            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7b8ea2]">{product.category}</div>
                            <h4 className="line-clamp-2 text-base font-semibold text-[#153b60]">{product.name}</h4>
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-base font-semibold text-[#153b60]">₹{product.price.toLocaleString('en-IN')}</span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => onViewProduct(product)}
                                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#dfeaf7] bg-[#f7fbff] text-[#153b60] transition hover:bg-[#edf6ff]"
                                  aria-label={`View ${product.name}`}
                                  title="View product"
                                >
                                  <Eye size={16} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onAddToBag(product)}
                                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#153b60] text-white shadow-sm transition hover:scale-105 hover:bg-[#0f2d49] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#87ceeb]"
                                  aria-label={`Add ${product.name} to bag`}
                                  title="Add to bag"
                                >
                                  <ShoppingBag size={17} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-[22px] border border-dashed border-[#cfe0f0] bg-[#f9fbff] p-6 text-center text-sm leading-6 text-[#49637d]">
                      No exact matches were found for this combination yet. Try a different budget or preferred style to uncover more gift ideas.
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ShopByBudget({ selectedBudgetRange, onSelectBudget }) {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="text-center">
        <h3 className="mt-2 font-display text-2xl text-[#183B56] sm:text-3xl">Shop by Budget</h3>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-6">
        {budgetRanges.map((range) => {
          const isSelected = selectedBudgetRange?.id === range.id;

          return (
            <button
              key={range.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={range.amount ? `Show gifts under ₹${range.amount}` : `Show gifts from ₹${range.min} to ₹${range.max}`}
              onClick={() => onSelectBudget(range)}
              className="group flex flex-col items-center text-center"
            >
              <span className={`flex aspect-square w-full max-w-[174px] flex-col items-center justify-center rounded-[20px] border-[5px] border-white bg-gradient-to-br from-[#183B56] via-[#21658A] to-[#87CEEB] px-2 text-white shadow-[0_14px_34px_rgba(24,59,86,0.2)] ring-1 ring-[#87CEEB]/40 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_20px_40px_rgba(24,59,86,0.28)] group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-[#D6B77A] sm:border-[7px] ${isSelected ? 'scale-105 ring-4 ring-[#D6B77A]' : ''}`}>
                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#DDF5FF] sm:text-xs">
                  {range.amount ? 'Under' : 'Budget'}
                </span>
                <span className="mt-1 font-display text-[clamp(1.05rem,3.8vw,2rem)] leading-tight">
                  {range.amount ? `₹${range.amount}` : `₹${range.min}–${range.max}`}
                </span>
              </span>
              <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#183B56] sm:mt-3 sm:text-xs">
                {range.amount ? 'And under' : 'Gift range'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const featuredCategoryLabels = {
  anniversary: 'Anniversary',
  wedding: 'Wedding',
  'farewell-gifts': 'Farewell',
};

function FeaturedCategoriesCarousel({ categories, selectedCategory, onSelectCategory, prefersReducedMotion }) {
  const viewportRef = useRef(null);
  const firstGroupRef = useRef(null);
  const dragRef = useRef(null);
  const draggedClickRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    let frameId;
    let previousTime = 0;
    const scrollFrame = (time) => {
      const viewport = viewportRef.current;
      const cycleWidth = firstGroupRef.current?.scrollWidth ?? 0;
      if (viewport && cycleWidth) {
        const elapsed = previousTime ? Math.min(time - previousTime, 50) : 0;
        viewport.scrollLeft += elapsed * 0.018;
        if (viewport.scrollLeft >= cycleWidth) viewport.scrollLeft -= cycleWidth;
      }
      previousTime = time;
      frameId = window.requestAnimationFrame(scrollFrame);
    };

    frameId = window.requestAnimationFrame(scrollFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [prefersReducedMotion]);

  const scrollByCategory = (direction) => {
    const viewport = viewportRef.current;
    const firstCard = firstGroupRef.current?.firstElementChild;
    const cycleWidth = firstGroupRef.current?.scrollWidth ?? 0;
    if (!viewport || !firstCard || !cycleWidth) return;

    if (direction < 0 && viewport.scrollLeft <= 1) viewport.scrollLeft = cycleWidth;
    if (direction > 0 && viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 1) {
      viewport.scrollLeft -= cycleWidth;
    }

    const gap = Number.parseFloat(window.getComputedStyle(firstGroupRef.current).columnGap) || 18;
    viewport.scrollBy({
      left: direction * (firstCard.getBoundingClientRect().width + gap),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === 'touch' || event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: viewportRef.current.scrollLeft,
      moved: false,
      captured: false,
    };
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const distance = event.clientX - drag.startX;
    if (Math.abs(distance) > 5) drag.moved = true;
    if (drag.moved) {
      if (!drag.captured) {
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.captured = true;
      }
      viewportRef.current.scrollLeft = drag.startScrollLeft - distance;
      event.preventDefault();
    }
  };

  const handlePointerUp = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (drag.moved) {
      draggedClickRef.current = true;
      window.setTimeout(() => { draggedClickRef.current = false; }, 0);
    }
  };

  return (
    <div
      className="w-full"
      onClickCapture={(event) => {
        if (draggedClickRef.current) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      <div
        ref={viewportRef}
        className="category-marquee category-marquee--static cursor-grab select-none active:cursor-grabbing"
        aria-label="Featured gift categories. Drag or swipe to browse."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            scrollByCategory(event.key === 'ArrowLeft' ? -1 : 1);
          }
        }}
      >
        <div className="category-marquee__track category-marquee__track--static">
          {[0, 1].map((groupIndex) => (
            <div
              key={groupIndex}
              ref={groupIndex === 0 ? firstGroupRef : undefined}
              className="category-marquee__group"
              aria-hidden={groupIndex === 1 ? 'true' : undefined}
            >
              {categories.map((category) => (
                groupIndex === 0 ? (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => onSelectCategory(category.id)}
                    aria-pressed={selectedCategory === category.id}
                    className={`group min-w-[82px] shrink-0 text-center transition sm:min-w-[136px] ${selectedCategory === category.id ? 'opacity-100' : 'opacity-95'}`}
                  >
                    <span className={`mx-auto mb-0 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#EAF0F4] transition group-hover:scale-[1.02] sm:mb-2 sm:h-32 sm:w-32 ${selectedCategory === category.id ? 'ring-4 ring-[#183B56]/10' : ''}`}>
                      {category.image && <img src={category.image} alt="" className="h-full w-full object-cover" />}
                    </span>
                    <span className="block text-center text-[12px] font-medium leading-tight text-[#183B56] sm:text-[14px]">
                      {featuredCategoryLabels[category.id] ?? category.title}
                    </span>
                  </button>
                ) : (
                  <div key={category.id} className="min-w-[82px] shrink-0 text-center opacity-95 sm:min-w-[136px]">
                    <span className="mx-auto mb-0 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#EAF0F4] sm:mb-2 sm:h-32 sm:w-32">
                      {category.image && <img src={category.image} alt="" className="h-full w-full object-cover" />}
                    </span>
                    <span className="block text-center text-[12px] font-medium leading-tight text-[#183B56] sm:text-[14px]">
                      {featuredCategoryLabels[category.id] ?? category.title}
                    </span>
                  </div>
                )
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CustomerReviews() {
  const [activeReview, setActiveReview] = useState(0);
  const [approvedReviews, setApprovedReviews] = useState([]);
  const prefersReducedMotion = useReducedMotion();
  useEffect(() => {
    let active = true;
    fetch('/api/store/reviews')
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Approved reviews could not be loaded.');
        return result.items;
      })
      .then((items) => {
        if (active) {
          setApprovedReviews(items.map((item) => ({
            name: item.customerName,
            review: `${item.title}: ${item.description}`,
            product: item.productName || 'Customer review',
            rating: item.rating,
          })));
        }
      })
      .catch((error) => console.error('Approved storefront reviews could not be loaded.', error));
    return () => { active = false; };
  }, []);
  const visibleReviews = approvedReviews.length ? approvedReviews : testimonials;
  const activeIndex = activeReview % visibleReviews.length;
  const review = visibleReviews[activeIndex];
  const transitionReview = (direction) => {
    setActiveReview((index) => (index + direction + visibleReviews.length) % visibleReviews.length);
  };

  return (
    <motion.section
      id="customer-reviews"
      className="relative isolate overflow-hidden py-16 text-white sm:py-20"
      style={{
        backgroundColor: '#081a30',
        backgroundImage:
          'radial-gradient(ellipse at 12% 18%, rgba(32, 91, 137, .16), transparent 38%), radial-gradient(ellipse at 88% 78%, rgba(32, 78, 118, .14), transparent 42%), linear-gradient(135deg, rgba(8, 26, 48, .18), rgba(16, 45, 73, .14) 52%, rgba(8, 26, 48, .26)), url("/customer-reviews-background.png")',
        backgroundPosition: 'center',
        backgroundSize: 'cover',
      }}
      aria-label="Customer reviews"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute left-[7%] top-[18%] text-[#d9bd7a]/75"
        animate={prefersReducedMotion ? undefined : { y: [0, -9, 0], rotate: [0, 7, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Heart size={20} fill="currentColor" />
      </motion.span>
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute right-[9%] top-[14%] text-[#e9d39b]/75"
        animate={prefersReducedMotion ? undefined : { y: [0, 8, 0], scale: [1, 1.12, 1] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
      >
        <Sparkles size={18} />
      </motion.span>
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[22%] left-[12%] text-[#e9d39b]/55"
        animate={prefersReducedMotion ? undefined : { y: [0, -7, 0], rotate: [0, -8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      >
        <Sparkles size={13} />
      </motion.span>
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-28 hidden h-36 w-80 rotate-[-28deg] border-y border-[#83c6e8]/20 bg-gradient-to-r from-[#4ca4d3]/5 via-[#62b5dc]/20 to-[#4ca4d3]/5 sm:block" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col items-center justify-between gap-5 text-center sm:mb-10 sm:flex-row sm:text-left">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#c6e7f8]">A note from our customers</p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,5vw,3rem)] leading-tight text-white">
              A little <span className="text-[#e6c980]">love</span>, beautifully wrapped.
            </h2>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 sm:justify-end">
            <Link
              to="/write-review"
              className="inline-flex min-h-10 items-center rounded-full border border-[#d6bb7c]/55 bg-[#d6bb7c]/10 px-4 text-[11px] font-semibold tracking-wide text-[#f4e3b2] transition hover:border-[#e8d39c] hover:bg-[#d6bb7c]/20"
            >
              Write a Review
            </Link>
            <span aria-live="polite" className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-2 text-[10px] font-semibold tracking-[0.12em] text-[#d9f1fc]">
              {String(activeIndex + 1).padStart(2, '0')} <span className="text-white/45">/ {String(visibleReviews.length).padStart(2, '0')}</span>
            </span>
          </div>
        </header>

        <article
          className="relative overflow-hidden rounded-[26px] border border-[#d9c180]/35 bg-[linear-gradient(125deg,rgba(255,255,255,.12),rgba(255,255,255,.045)_48%,rgba(55,112,151,.15))] p-5 shadow-[0_24px_80px_rgba(0,0,0,.28),inset_0_1px_0_rgba(255,255,255,.12)] backdrop-blur-xl sm:rounded-[32px] sm:p-8 lg:p-10"
          aria-label={`Review ${activeIndex + 1} of ${visibleReviews.length}`}
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-[20px] border border-white/[0.06] sm:inset-3 sm:rounded-[25px]" />
          <div className="relative">
            <div className="min-w-0">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeIndex}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.32, ease: 'easeOut' }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-1 text-[#e3c474]" aria-label={`${review.rating} out of 5 stars`}>
                      {[...Array(review.rating)].map((_, index) => (
                        <Star key={index} size={16} fill="currentColor" />
                      ))}
                    </div>
                    <MessageCircleHeart size={21} className="shrink-0 text-[#9bd7f2]" aria-hidden="true" />
                  </div>
                  <p className="mt-5 max-w-2xl font-display text-[clamp(1.2rem,2.5vw,1.8rem)] leading-relaxed text-[#f4f7fa]">
                    “{review.review}”
                  </p>
                  <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#d8bd78] bg-[radial-gradient(circle_at_30%_25%,rgba(235,211,148,.24),rgba(255,255,255,.06))] font-display text-sm font-semibold text-[#f1d991] shadow-[0_0_20px_rgba(216,189,120,.12)]" aria-hidden="true">
                        {review.name.split(/\s+/).map((part) => part[0]).join('')}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-display text-lg text-white sm:text-xl">{review.name}</p>
                        <p className="mt-0.5 truncate text-xs text-[#c4d9e8] sm:text-sm">{review.product}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => transitionReview(-1)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6bb7c]/55 bg-white/[0.04] text-[#ebd69c] transition hover:border-[#ebd69c] hover:bg-[#d6bb7c]/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ebd69c]"
                        aria-label="Show previous review"
                      >
                        <ArrowLeft size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => transitionReview(1)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6bb7c]/55 bg-[#d6bb7c]/15 text-[#f1d991] transition hover:border-[#ebd69c] hover:bg-[#d6bb7c]/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ebd69c]"
                        aria-label="Show next review"
                      >
                        <ArrowRight size={17} />
                      </button>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-center gap-2 lg:justify-start" role="group" aria-label="Choose a customer review">
                    {visibleReviews.map((testimonial, index) => (
                      <button
                        key={`${testimonial.name}-${index}`}
                        type="button"
                        onClick={() => setActiveReview(index)}
                        aria-label={`Show review by ${testimonial.name}`}
                        aria-current={index === activeIndex ? 'true' : undefined}
                        className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ebd69c] ${index === activeIndex ? 'w-7 bg-[#e6c980]' : 'w-1.5 bg-white/35 hover:bg-white/65'}`}
                      />
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

          </div>
        </article>

      </div>
    </motion.section>
  );
}

function HomePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const giftPointerX = useMotionValue(0);
  const giftPointerY = useMotionValue(0);
  const smoothGiftPointerX = useSpring(giftPointerX, { stiffness: 120, damping: 22, mass: 0.45 });
  const smoothGiftPointerY = useSpring(giftPointerY, { stiffness: 120, damping: 22, mass: 0.45 });
  const glowParallaxX = useTransform(smoothGiftPointerX, [-1, 1], [-2, 2]);
  const glowParallaxY = useTransform(smoothGiftPointerY, [-1, 1], [-2, 2]);
  const boxParallaxX = useTransform(smoothGiftPointerX, [-1, 1], [-4, 4]);
  const boxParallaxY = useTransform(smoothGiftPointerY, [-1, 1], [-3, 3]);
  const giftParallaxX = useTransform(smoothGiftPointerX, [-1, 1], [-7, 7]);
  const giftParallaxY = useTransform(smoothGiftPointerY, [-1, 1], [-6, 6]);
  const sparkleParallaxX = useTransform(smoothGiftPointerX, [-1, 1], [-8, 8]);
  const sparkleParallaxY = useTransform(smoothGiftPointerY, [-1, 1], [-7, 7]);
  const [cartItems, setCartItems] = useState([]);
  const [publicStoreSettings, setPublicStoreSettings] = useState(null);
  const [storeCategories, setStoreCategories] = useState(
    () => giftCategories.map((category) => ({ ...category, image: '' })),
  );
  const [liveCollectionProducts, setLiveCollectionProducts] = useState(ourCollectionProducts);
  const [liveNewArrivals, setLiveNewArrivals] = useState([]);
  const [isNewArrivalsLoading, setIsNewArrivalsLoading] = useState(false);
  const [newArrivalsError, setNewArrivalsError] = useState('');
  const [wishlistIds, setWishlistIds] = useState(['photo-frame', 'teddy-bear']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBudgetRange, setSelectedBudgetRange] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [designName, setDesignName] = useState('Ari & Sam');
  const [designMessage, setDesignMessage] = useState('For all the little moments we treasure');
  const [customiseOpen, setCustomiseOpen] = useState(false);
  const [heroOffset, setHeroOffset] = useState({ x: 0, y: 0 });
  const [trendingFrameSize, setTrendingFrameSize] = useState('');
  const [trendingUvClockSize, setTrendingUvClockSize] = useState('');
  const [trendingLeafFrameSize, setTrendingLeafFrameSize] = useState('');
  const [trendingMoonFrameSize, setTrendingMoonFrameSize] = useState('');
  const [trendingMdfFrameSize, setTrendingMdfFrameSize] = useState('');
  const [trendingAcrylicLedSize, setTrendingAcrylicLedSize] = useState('');
  const [trendingGlitteryHeartSize, setTrendingGlitteryHeartSize] = useState('');
  const [trendingHeartPlaqueSize, setTrendingHeartPlaqueSize] = useState('');
  const trendingCarouselRef = useRef(null);
  const scrollTrendingCarousel = (direction) => {
    const track = trendingCarouselRef.current;
    if (!track) return;
    const card = track.querySelector('article');
    if (!card) return;
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 20;
    const cardWidth = card.getBoundingClientRect().width;
    const visibleCards = Math.max(1, Math.round(track.clientWidth / (cardWidth + gap)));
    const step = visibleCards * (cardWidth + gap) - gap;
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  useEffect(() => {
    if (location.pathname === '/' && location.hash === '#new-arrivals') {
      navigate('/new-arrivals', { replace: true });
      return undefined;
    }
    if (location.pathname !== '/' || !location.hash) return undefined;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash, location.pathname, navigate, prefersReducedMotion]);

  useEffect(() => {
    let active = true;
    fetch('/api/store/settings')
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Store contact details could not be loaded.');
        return result.settings;
      })
      .then((settings) => { if (active) setPublicStoreSettings(settings); })
      .catch((error) => console.error('Public store contact details could not be loaded.', error));
    return () => { active = false; };
  }, []);
  const routeCategories = useMemo(
    () => storeCategories.map((category) => ({
      ...category,
      productIds: categoryProductIds[category.id] ?? [],
    })),
    [storeCategories],
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let categoryRequestVersion = 0;
    const needsHomeCatalog = location.pathname === '/' || location.pathname === '/categories';
    const loadProducts = async () => {
      try {
        const response = await fetch('/api/products?catalog=collections', { signal: controller.signal });
        if (!response.ok) throw new Error('The live product catalog could not be loaded.');
        const result = await response.json();
        if (!Array.isArray(result.items)) throw new Error('The live product catalog response was invalid.');
        const collectionProductIds = new Set(ourCollectionProducts.map((product) => product.id));
        setLiveCollectionProducts(result.items.filter((product) => collectionProductIds.has(product.id)));
      } catch (error) {
        if (error.name === 'AbortError') return;
        console.error('Collection catalog request failed.', error);
      }
    };
    const loadCategories = async () => {
      const requestVersion = ++categoryRequestVersion;
      try {
        const response = await fetch('/api/categories', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('Live gift categories could not be loaded.');
        const result = await response.json();
        if (!Array.isArray(result.items)) throw new Error('The live gift category response was invalid.');
        if (active && requestVersion === categoryRequestVersion) setStoreCategories(result.items);
      } catch (error) {
        if (error.name === 'AbortError' || !active || requestVersion !== categoryRequestVersion) return;
        console.error('Gift category request failed.', error);
      }
    };
    const loadNewArrivals = async () => {
      setIsNewArrivalsLoading(true);
      setNewArrivalsError('');
      try {
        const response = await fetch('/api/products?catalog=all&newArrivals=true&sort=newest', {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('New arrival products could not be loaded.');
        const result = await response.json();
        if (!Array.isArray(result.items)) throw new Error('The new arrivals response was invalid.');
        if (active) setLiveNewArrivals(result.items);
      } catch (error) {
        if (error.name !== 'AbortError' && active) {
          setNewArrivalsError('New Arrivals could not be loaded. Please refresh to try again.');
          console.error('New arrivals request failed.', error);
        }
      } finally {
        if (active) setIsNewArrivalsLoading(false);
      }
    };
    const refreshCategories = () => {
      if (document.visibilityState === 'visible') loadCategories();
    };
    if (needsHomeCatalog) {
      loadProducts();
      loadCategories();
      window.addEventListener('focus', refreshCategories);
      document.addEventListener('visibilitychange', refreshCategories);
    }
    if (location.pathname === '/new-arrivals') loadNewArrivals();
    return () => {
      active = false;
      controller.abort();
      if (needsHomeCatalog) {
        window.removeEventListener('focus', refreshCategories);
        document.removeEventListener('visibilitychange', refreshCategories);
      }
    };
  }, [location.pathname]);

  const handleGiftPointerMove = (event) => {
    if (event.pointerType === 'touch' || prefersReducedMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    giftPointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 2);
    giftPointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 2);
  };

  const handleGiftPointerLeave = () => {
    giftPointerX.set(0);
    giftPointerY.set(0);
  };

  const filteredProducts = useMemo(() => {
    if (selectedBudgetRange) {
      return liveCollectionProducts.filter(
        (product) => product.price >= selectedBudgetRange.min && product.price <= selectedBudgetRange.max,
      );
    }

    if (selectedCategory === 'All') return liveCollectionProducts;

    const selectedProductIds = categoryProductIds[selectedCategory] ?? [];
    const selectedStoreCategory = storeCategories.find((category) => category.id === selectedCategory);
    const matches = liveCollectionProducts.filter((product) =>
      selectedProductIds.includes(product.id)
      || product.categoryId === selectedCategory
      || product.category === selectedStoreCategory?.title,
    );

    return matches.length > 0 ? matches : liveCollectionProducts;
  }, [liveCollectionProducts, selectedCategory, selectedBudgetRange, storeCategories]);

  const searchResults = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const searchableProducts = [...products, ...personalizedProducts, ...liveCollectionProducts];
    if (!term) return searchableProducts.slice(0, 6);

    return searchableProducts.filter(
      (product) =>
        product.name.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term) ||
        product.badge?.toLowerCase().includes(term),
    );
  }, [liveCollectionProducts, searchTerm]);

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const trendingDoubleSideFrame = categoryOnlyProducts.find((product) => product.id === 'trending-double-side-frame');
  const trendingUvPhotoClock = categoryOnlyProducts.find((product) => product.id === 'trending-uv-photo-clock');
  const trendingNaturalLeafFrame = categoryOnlyProducts.find((product) => product.id === 'trending-natural-leaf-with-frame');
  const trendingMoonFrame = categoryOnlyProducts.find((product) => product.id === 'trending-moon-shape-name-frame');
  const trendingEyePendant = categoryOnlyProducts.find((product) => product.id === 'trending-eye-pendant-double-side');
  const trendingMdfFrame = categoryOnlyProducts.find((product) => product.id === 'trending-mdf-frame-any-shape');
  const trendingAcrylicLed = categoryOnlyProducts.find((product) => product.id === 'trending-acrylic-cutout-led');
  const trendingGlitteryHeartLed = categoryOnlyProducts.find((product) => product.id === 'trending-glittery-heart-led');
  const trendingHeartPlaque = categoryOnlyProducts.find((product) => product.id === 'trending-heart-shaped-plaque');
  const trendingWoodenCalendar = categoryOnlyProducts.find((product) => product.id === 'wooden-calendar-engraving');
  const wishlistProducts = wishlistIds
    .map((id) => [...products, ...personalizedProducts, ...collectionProducts, ...liveCollectionProducts, ...bestSellingProducts].find((product) => product.id === id))
    .filter(Boolean);

  const handleAddToBag = (product, { openCart = true } = {}) => {
    setCartItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...current, {
        ...product,
        quantity: Number.isInteger(product.quantity) && product.quantity > 0 ? product.quantity : 1,
      }];
    });
    setCartOpen(openCart);
    setWishlistOpen(false);
    setSearchOpen(false);
    setSelectedProduct(null);
  };

  const handleBuyNow = (product) => {
    handleAddToBag(product, { openCart: false });
    navigate('/checkout');
  };

  const handleUpdateQuantity = (productId, delta) => {
    setCartItems((current) =>
      current.flatMap((item) => {
        if (item.id !== productId) return [item];
        const nextQuantity = item.quantity + delta;
        return nextQuantity <= 0 ? [] : [{ ...item, quantity: nextQuantity }];
      }),
    );
  };

  const handleRemoveItem = (productId) => {
    setCartItems((current) => current.filter((item) => item.id !== productId));
  };

  const toggleWishlist = (productId) => {
    setWishlistIds((current) =>
      current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId],
    );
  };

  const handlePersonalizeProduct = (product) => {
    setSearchOpen(false);
    setWishlistOpen(false);
    setSelectedProduct(null);
    navigate(`/personalized/${product.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHeroMouseMove = (event) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 14;
    setHeroOffset({ x, y });
  };

  if (location.pathname === '/checkout') {
    return <CheckoutPage items={cartItems} onOrderPlaced={() => setCartItems([])} />;
  }

  if (location.pathname === '/categories' || location.pathname === '/farewell-gifts' || location.pathname === '/combos' || location.pathname === '/gifts-under-99' || location.pathname === '/gifts-100-to-299' || location.pathname === '/gifts-300-to-599') {
    return (
      <CategoriesPage
        products={products}
        homeCategories={routeCategories}
        cartItems={cartItems}
        cartCount={cartCount}
        wishlistIds={wishlistIds}
        wishlistProducts={wishlistProducts}
        cartOpen={cartOpen}
        wishlistOpen={wishlistOpen}
        accountOpen={accountOpen}
        onPersonalizeProduct={handlePersonalizeProduct}
        onSetAccountOpen={setAccountOpen}
        onSetCartOpen={setCartOpen}
        onSetWishlistOpen={setWishlistOpen}
        onToggleWishlist={toggleWishlist}
        onAddToBag={handleAddToBag}
        onBuyNow={handleBuyNow}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setCartOpen(false);
          navigate('/checkout');
        }}
        onViewProduct={setSelectedProduct}
        selectedProduct={selectedProduct}
        onCloseProduct={() => setSelectedProduct(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFCF7] text-[#243746]">
      <header className="fixed inset-x-0 top-0 z-40 bg-[#183B56] shadow-[0_10px_35px_rgba(10,35,55,0.18)]">
        <div className="border-b border-white/10 bg-[#102D44] px-2 py-1.5 text-center text-[8px] font-semibold uppercase tracking-[0.14em] text-white sm:px-3 sm:py-2 sm:text-[11px] sm:tracking-[0.28em]">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-1 sm:gap-3 sm:px-2">
            <span className="text-[#EAF7FF]">Luxury gifting for every celebration</span>
            <button
              type="button"
              onClick={() => {
                if (location.pathname === '/contact') {
                  navigate('/#featured-products');
                  return;
                }
                document.getElementById(
                  location.pathname === '/new-arrivals'
                    ? 'new-arrivals-products'
                    : location.pathname.startsWith('/relationship/')
                      ? 'relationship-gifts'
                      : location.pathname.startsWith('/personalized')
                        ? 'personalized-products'
                        : 'featured-products',
                )?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="shrink-0 rounded-full border border-white/40 bg-white/10 px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-white hover:text-[#183B56] sm:px-3 sm:text-[9px] sm:tracking-[0.22em]"
            >
              Shop Now
            </button>
          </div>
        </div>

        <nav className="relative mx-auto flex max-w-7xl items-center justify-between px-3 py-4 sm:px-4 sm:py-4 lg:px-8">
          <Link to="/" aria-label="Home" className="absolute left-1/2 z-10 -translate-x-1/2 shrink-0 xl:static xl:translate-x-0">
            <Logo compact />
          </Link>

          <div className="hidden shrink-0 items-center gap-4 xl:flex">
            {navLinks.map((link) => {
              const href = link.label === 'Home' && location.pathname !== '/' ? '/' : link.href;
              const isRoute = href.startsWith('/');
              const LinkComponent = isRoute ? Link : 'a';
              const linkProps = isRoute ? { to: href } : { href };
              return (
                <LinkComponent
                  key={link.label}
                  {...linkProps}
                  onClick={() => {
                    if (link.label === 'Home') window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group relative whitespace-nowrap text-[13px] font-medium tracking-[0.01em] text-white transition hover:text-[#87CEEB]"
                >
                  <span>{link.label}</span>
                  <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-[#87CEEB] transition-transform duration-300 group-hover:scale-x-100" />
                </LinkComponent>
              );
            })}
          </div>

          <div className="ml-auto flex items-center gap-0 sm:gap-1 xl:ml-0">
            <button type="button" onClick={() => setSearchOpen(true)} className="flex h-7 w-7 items-center justify-center rounded-full text-white transition hover:bg-white/10 hover:text-[#87CEEB] sm:h-9 sm:w-9" aria-label="Search gifts">
              <Search size={19} />
            </button>
            <button type="button" onClick={() => setAccountOpen(true)} className="flex h-7 w-7 items-center justify-center rounded-full text-white transition hover:bg-white/10 hover:text-[#87CEEB] sm:h-9 sm:w-9" aria-label="Open account login">
              <UserRound size={19} />
            </button>
            <button type="button" onClick={() => setWishlistOpen(true)} className="flex h-7 w-7 items-center justify-center rounded-full text-white transition hover:bg-white/10 hover:text-[#87CEEB] sm:h-9 sm:w-9" aria-label="Open wishlist">
              <Heart size={19} />
            </button>
            <button type="button" onClick={() => setCartOpen(true)} className="relative flex h-7 w-7 items-center justify-center rounded-full text-white transition hover:bg-white/10 hover:text-[#87CEEB] sm:h-9 sm:w-9" aria-label={`Cart, ${cartCount} items`}>
              <ShoppingBag size={19} />
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#87CEEB] px-1 text-[9px] font-semibold text-[#183B56]">
                {cartCount}
              </span>
            </button>
          </div>

          <button type="button" onClick={() => setMenuOpen(!menuOpen)} className="absolute left-3 rounded-full border border-white/30 bg-white/10 p-3 text-white xl:hidden" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}>
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>

        <AnimatePresence>
          {menuOpen ? (
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="border-t border-white/15 bg-[#183B56] px-4 py-5 xl:hidden">
              <div className="space-y-4">
                {navLinks.map((link) => {
                  const href = link.label === 'Home' && location.pathname !== '/' ? '/' : link.href;
                  const isRoute = href.startsWith('/');
                  const LinkComponent = isRoute ? Link : 'a';
                  const linkProps = isRoute ? { to: href } : { href };
                  return (
                    <LinkComponent
                      key={link.label}
                      {...linkProps}
                      onClick={() => {
                        setMenuOpen(false);
                        if (link.label === 'Home') window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="block text-base font-medium text-white"
                    >
                      {link.label}
                    </LinkComponent>
                  );
                })}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <main id="home" className="pt-[128px] sm:pt-[124px] lg:pt-[132px]">
        {location.pathname === '/new-arrivals' ? (
          <section id="new-arrivals-products" className="min-h-[65vh] bg-white py-10 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 lg:px-8">
              <div className="mb-8 text-center">
                <h1 className="font-display text-[clamp(2rem,7vw,3rem)] leading-tight text-[#183B56]">
                  New Arrivals
                </h1>
                <div aria-hidden="true" className="relative mx-auto mt-3 flex w-28 items-center justify-center">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-[#F0D9DE]" />
                  <span className="relative bg-white px-2 text-[#D98296]">
                    <Heart size={16} strokeWidth={1.8} fill="#F9DDE4" />
                  </span>
                </div>
              </div>
              {liveNewArrivals.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
                  {liveNewArrivals.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isWishlisted={wishlistIds.includes(product.id)}
                      onToggleWishlist={toggleWishlist}
                      onAddToBag={handleAddToBag}
                      onViewProduct={handlePersonalizeProduct}
                      animationDelay={index * 0.06}
                      variant="catalog"
                    />
                  ))}
                </div>
              ) : isNewArrivalsLoading ? (
                <p role="status" className="rounded-2xl border border-dashed border-[#D9E7EF] bg-[#F8FBFF] px-5 py-8 text-center text-sm text-[#667B88]">
                  Loading New Arrivals…
                </p>
              ) : newArrivalsError ? (
                <p role="alert" className="rounded-2xl border border-dashed border-[#D9E7EF] bg-[#F8FBFF] px-5 py-8 text-center text-sm text-[#667B88]">
                  {newArrivalsError}
                </p>
              ) : (
                <p className="rounded-2xl border border-dashed border-[#D9E7EF] bg-[#F8FBFF] px-5 py-8 text-center text-sm text-[#667B88]">
                  New gifts added as New Arrivals will appear here.
                </p>
              )}
            </div>
          </section>
        ) : location.pathname === '/contact' ? (
          <ContactPage />
        ) : location.pathname.startsWith('/personalized') || location.pathname.startsWith('/relationship/') ? (
          <PersonalizedGiftsContent
            onAddToBag={handleAddToBag}
            onBuyNow={handleBuyNow}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
          />
        ) : (
          <>
        <section id="categories" className="bg-white pb-1 pt-0 sm:pb-2">
          <FeaturedCategoriesCarousel
            categories={storeCategories}
            selectedCategory={selectedCategory}
            prefersReducedMotion={prefersReducedMotion}
            onSelectCategory={(categoryId) => {
              if (categoryId === 'anniversary') {
                navigate('/categories?category=anniversary#category-gifts');
                return;
              }
              if (categoryId === 'farewell-gifts') {
                navigate('/farewell-gifts');
                return;
              }
              if (categoryId === 'return-gifts') {
                navigate('/combos');
                return;
              }
              if (categoryId === 'hampers') {
                navigate('/categories?category=hampers#category-gifts');
                return;
              }
              if (['wedding', 'women', 'boys', 'kids'].includes(categoryId)) {
                navigate(`/categories?category=${categoryId}#category-gifts`);
                return;
              }
              setSelectedCategory(categoryId);
              setSelectedBudgetRange(null);
              document.getElementById('featured-products')?.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
                block: 'start',
              });
            }}
          />
        </section>

        <section className="relative h-[38svh] min-h-[220px] max-h-[380px] overflow-hidden bg-[#102D44] sm:h-[58vh] sm:min-h-[360px] sm:max-h-[760px] lg:h-[68vh] lg:min-h-[420px]">
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src="/gemini_generated_video_47cac1c4.mp4"
            autoPlay
            loop
            muted
            playsInline
          />
        </section>

        <section id="featured-products" className="bg-[#F8FBFF] pb-10 pt-6 sm:pb-20 sm:pt-8 lg:pb-24 lg:pt-10">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="mb-8 text-center sm:mb-12">
              <h2 className="font-display text-[clamp(2rem,8vw,3rem)] leading-tight text-[#183B56]">
                Trending Gifts in 2027
              </h2>
            </div>
            {trendingUvPhotoClock ? (
              <div className="relative mb-10 sm:mb-14">
                <button type="button" onClick={() => scrollTrendingCarousel(-1)} aria-label="Previous trending gifts" className="trending-gifts-arrow trending-gifts-arrow--left">‹</button>
                <div ref={trendingCarouselRef} className="trending-gifts-track">
                <article className="overflow-hidden rounded-[26px] border border-[#dce9f5] bg-white shadow-[0_18px_48px_rgba(21,59,96,0.07)]">
                  <button
                    type="button"
                    onClick={() => handlePersonalizeProduct(trendingUvPhotoClock)}
                    className="block w-full overflow-hidden bg-white"
                    aria-label="View Uv Photo Clock"
                  >
                    <img
                      src={trendingUvPhotoClock.image}
                      alt="Uv Photo Clock"
                      className="h-64 w-full object-cover transition duration-500 hover:scale-105 sm:h-72"
                    />
                  </button>
                  <div className="p-4 sm:p-5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7792a9]">
                      {trendingUvPhotoClock.category}
                    </p>
                    <h3 className="mt-2 min-h-[3.5rem] font-display text-[1.35rem] leading-tight text-[#153b60]">
                      {trendingUvPhotoClock.name}
                    </h3>
                    <p className="mt-2 w-fit rounded-full border border-[#D4E5F2] bg-[#EDF6FD] px-2 py-0.5 text-xs font-semibold text-[#315D7A]">
                      UV printed clock
                    </p>
                    <p className="mt-3 text-lg font-semibold text-[#153b60]">
                      From ₹{trendingUvPhotoClock.price.toLocaleString('en-IN')}
                    </p>
                    <label className="mt-3 block text-xs font-semibold text-[#315D7A]">
                      Sizes
                      <select
                        value={trendingUvClockSize}
                        onChange={(event) => setTrendingUvClockSize(event.target.value)}
                        className="mt-2 min-h-11 w-full rounded-xl border border-[#D9E7EF] bg-white px-3 py-2 text-sm text-[#153b60]"
                      >
                        <option value="">Select a size</option>
                        {trendingUvPhotoClock.sizeOptions.map((option) => (
                          <option key={option.label} value={option.label}>
                            {option.label} · ₹{option.price.toLocaleString('en-IN')}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      onClick={() => handlePersonalizeProduct(trendingUvPhotoClock)}
                      className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#153b60] text-sm font-semibold text-white"
                    >
                      Personalize
                    </button>
                  </div>
                </article>
                {trendingNaturalLeafFrame ? (
                  <article className="overflow-hidden rounded-[26px] border border-[#dce9f5] bg-white shadow-[0_18px_48px_rgba(21,59,96,0.07)]">
                    <button
                      type="button"
                      onClick={() => handlePersonalizeProduct(trendingNaturalLeafFrame)}
                      className="trending-natural-leaf-image block w-full overflow-hidden bg-[#f8fbfd]"
                      aria-label="View Natural Leaf With Frame"
                    >
                      <img
                        src={trendingNaturalLeafFrame.image}
                        alt="Natural Leaf With Frame"
                        className="h-64 w-full object-contain transition duration-500 hover:scale-105 sm:h-72"
                      />
                    </button>
                    <div className="p-4 sm:p-5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7792a9]">
                        {trendingNaturalLeafFrame.category}
                      </p>
                      <h3 className="mt-2 min-h-[3.5rem] font-display text-[1.35rem] leading-tight text-[#153b60]">
                        {trendingNaturalLeafFrame.name}
                      </h3>
                      <p className="mt-2 w-fit rounded-full border border-[#D4E5F2] bg-[#EDF6FD] px-2 py-0.5 text-xs font-semibold text-[#315D7A]">
                        Natural leaf · Personalised frame
                      </p>
                      <p className="mt-3 text-lg font-semibold text-[#153b60]">
                        From ₹{trendingNaturalLeafFrame.price.toLocaleString('en-IN')}
                      </p>
                      <label className="mt-3 block text-xs font-semibold text-[#315D7A]">
                        Sizes
                        <select
                          value={trendingLeafFrameSize}
                          onChange={(event) => setTrendingLeafFrameSize(event.target.value)}
                          className="mt-2 min-h-11 w-full rounded-xl border border-[#D9E7EF] bg-white px-3 py-2 text-sm text-[#153b60]"
                        >
                          <option value="">Select a size</option>
                          {trendingNaturalLeafFrame.sizeOptions.map((option) => (
                            <option key={option.label} value={option.label}>
                              {option.label} · ₹{option.price.toLocaleString('en-IN')}
                            </option>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        onClick={() => handlePersonalizeProduct(trendingNaturalLeafFrame)}
                        className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#153b60] text-sm font-semibold text-white"
                      >
                        Personalize
                      </button>
                    </div>
                  </article>
                ) : null}
                {trendingMoonFrame ? (
                  <article className="overflow-hidden rounded-[26px] border border-[#dce9f5] bg-white shadow-[0_18px_48px_rgba(21,59,96,0.07)]">
                    <button type="button" onClick={() => handlePersonalizeProduct(trendingMoonFrame)} className="block w-full overflow-hidden bg-white" aria-label="View Customised Moon Shape Name Frame">
                      <img src={trendingMoonFrame.image} alt="Customised Moon Shape Name Frame" className="h-64 w-full object-cover transition duration-500 hover:scale-105 sm:h-72" />
                    </button>
                    <div className="p-4 sm:p-5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7792a9]">{trendingMoonFrame.category}</p>
                      <h3 className="mt-2 min-h-[3.5rem] font-display text-[1.35rem] leading-tight text-[#153b60]">{trendingMoonFrame.name}</h3>
                      <p className="mt-2 w-fit rounded-full border border-[#D4E5F2] bg-[#EDF6FD] px-2 py-0.5 text-xs font-semibold text-[#315D7A]">12 inch LED</p>
                      <p className="mt-3 text-lg font-semibold text-[#153b60]">₹1,100</p>
                      <label className="mt-3 block text-xs font-semibold text-[#315D7A]">
                        Sizes
                        <select value={trendingMoonFrameSize} onChange={(event) => setTrendingMoonFrameSize(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-[#D9E7EF] bg-white px-3 py-2 text-sm text-[#153b60]">
                          <option value="">Select a size</option>
                          {trendingMoonFrame.sizeOptions.map((option) => (
                            <option key={option.label} value={option.label}>{option.label} · ₹{option.price.toLocaleString('en-IN')}</option>
                          ))}
                        </select>
                      </label>
                      <button type="button" onClick={() => handlePersonalizeProduct(trendingMoonFrame)} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#153b60] text-sm font-semibold text-white">
                        Personalize
                      </button>
                    </div>
                  </article>
                ) : null}
                {trendingEyePendant ? (
                  <article className="overflow-hidden rounded-[26px] border border-[#dce9f5] bg-white shadow-[0_18px_48px_rgba(21,59,96,0.07)]">
                    <button type="button" onClick={() => handlePersonalizeProduct(trendingEyePendant)} className="block w-full overflow-hidden bg-white" aria-label="View Eye Pendant Double Side">
                      <img src={trendingEyePendant.image} alt="Eye Pendant Double Side" className="h-64 w-full object-cover transition duration-500 hover:scale-105 sm:h-72" />
                    </button>
                    <div className="p-4 sm:p-5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7792a9]">{trendingEyePendant.category}</p>
                      <h3 className="mt-2 min-h-[3.5rem] font-display text-[1.35rem] leading-tight text-[#153b60]">{trendingEyePendant.name}</h3>
                      <p className="mt-2 w-fit rounded-full border border-[#D4E5F2] bg-[#EDF6FD] px-2 py-0.5 text-xs font-semibold text-[#315D7A]">Double-side pendant</p>
                      <p className="mt-3 text-lg font-semibold text-[#153b60]">₹350</p>
                      <button type="button" onClick={() => handlePersonalizeProduct(trendingEyePendant)} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#153b60] text-sm font-semibold text-white">
                        Personalize
                      </button>
                    </div>
                  </article>
                ) : null}
                {trendingMdfFrame ? (
                  <article className="overflow-hidden rounded-[26px] border border-[#dce9f5] bg-white shadow-[0_18px_48px_rgba(21,59,96,0.07)]">
                    <button type="button" onClick={() => handlePersonalizeProduct(trendingMdfFrame)} className="block w-full overflow-hidden bg-white" aria-label="View MDF Frame Any Shape">
                      <img src={trendingMdfFrame.image} alt="MDF Frame Any Shape" className="h-64 w-full object-cover transition duration-500 hover:scale-105 sm:h-72" />
                    </button>
                    <div className="p-4 sm:p-5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7792a9]">{trendingMdfFrame.category}</p>
                      <h3 className="mt-2 min-h-[3.5rem] font-display text-[1.35rem] leading-tight text-[#153b60]">{trendingMdfFrame.name}</h3>
                      <p className="mt-3 text-lg font-semibold text-[#153b60]">From ₹1,100</p>
                      <label className="mt-3 block text-xs font-semibold text-[#315D7A]">
                        Sizes
                        <select value={trendingMdfFrameSize} onChange={(event) => setTrendingMdfFrameSize(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-[#D9E7EF] bg-white px-3 py-2 text-sm text-[#153b60]">
                          <option value="">Select a size</option>
                          {trendingMdfFrame.sizeOptions.map((option) => (
                            <option key={option.label} value={option.label}>{option.label} · ₹{option.price.toLocaleString('en-IN')}</option>
                          ))}
                        </select>
                      </label>
                      <button type="button" onClick={() => handlePersonalizeProduct(trendingMdfFrame)} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#153b60] text-sm font-semibold text-white">
                        Personalize
                      </button>
                    </div>
                  </article>
                ) : null}
                {trendingAcrylicLed ? (
                  <article className="overflow-hidden rounded-[26px] border border-[#dce9f5] bg-white shadow-[0_18px_48px_rgba(21,59,96,0.07)]">
                    <button type="button" onClick={() => handlePersonalizeProduct(trendingAcrylicLed)} className="block w-full overflow-hidden bg-white" aria-label="View Acrylic Cutout LED">
                      <img src={trendingAcrylicLed.image} alt="Acrylic Cutout LED" className="h-64 w-full object-cover transition duration-500 hover:scale-105 sm:h-72" />
                    </button>
                    <div className="p-4 sm:p-5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7792a9]">{trendingAcrylicLed.category}</p>
                      <h3 className="mt-2 min-h-[3.5rem] font-display text-[1.35rem] leading-tight text-[#153b60]">{trendingAcrylicLed.name}</h3>
                      <p className="mt-3 text-lg font-semibold text-[#153b60]">From ₹1,500</p>
                      <label className="mt-3 block text-xs font-semibold text-[#315D7A]">
                        Sizes
                        <select value={trendingAcrylicLedSize} onChange={(event) => setTrendingAcrylicLedSize(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-[#D9E7EF] bg-white px-3 py-2 text-sm text-[#153b60]">
                          <option value="">Select a size</option>
                          {trendingAcrylicLed.sizeOptions.map((option) => (
                            <option key={option.label} value={option.label}>{option.label} · ₹{option.price.toLocaleString('en-IN')}</option>
                          ))}
                        </select>
                      </label>
                      <button type="button" onClick={() => handlePersonalizeProduct(trendingAcrylicLed)} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#153b60] text-sm font-semibold text-white">
                        Personalize
                      </button>
                    </div>
                  </article>
                ) : null}
                {trendingGlitteryHeartLed ? (
                  <article className="overflow-hidden rounded-[26px] border border-[#dce9f5] bg-white shadow-[0_18px_48px_rgba(21,59,96,0.07)]">
                    <button type="button" onClick={() => handlePersonalizeProduct(trendingGlitteryHeartLed)} className="block w-full overflow-hidden bg-white" aria-label="View Customised Glittery Heart LED">
                      <img src={trendingGlitteryHeartLed.image} alt="Customised Glittery Heart LED" className="h-64 w-full object-cover transition duration-500 hover:scale-105 sm:h-72" />
                    </button>
                    <div className="p-4 sm:p-5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7792a9]">{trendingGlitteryHeartLed.category}</p>
                      <h3 className="mt-2 min-h-[3.5rem] font-display text-[1.35rem] leading-tight text-[#153b60]">{trendingGlitteryHeartLed.name}</h3>
                      <p className="mt-3 text-lg font-semibold text-[#153b60]">₹1,100</p>
                      <button type="button" onClick={() => handlePersonalizeProduct(trendingGlitteryHeartLed)} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#153b60] text-sm font-semibold text-white">
                        Personalize
                      </button>
                    </div>
                  </article>
                ) : null}
                {trendingWoodenCalendar ? (
                  <article className="overflow-hidden rounded-[26px] border border-[#dce9f5] bg-white shadow-[0_18px_48px_rgba(21,59,96,0.07)]">
                    <button
                      type="button"
                      onClick={() => handlePersonalizeProduct(trendingWoodenCalendar)}
                      className="block w-full overflow-hidden bg-white"
                      aria-label="View Wooden Calendar Engraving"
                    >
                      <img
                        src={trendingWoodenCalendar.image}
                        alt="Wooden Calendar Engraving"
                        className="wooden-calendar-card-image h-64 w-full object-contain transition duration-500 hover:scale-105 sm:h-72"
                      />
                    </button>
                    <div className="p-4 sm:p-5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7792a9]">
                        Trending Gifts in 2027
                      </p>
                      <h3 className="mt-2 min-h-[3.5rem] font-display text-[1.35rem] leading-tight text-[#153b60]">
                        {trendingWoodenCalendar.name}
                      </h3>
                      <p className="mt-2 w-fit rounded-full border border-[#D4E5F2] bg-[#EDF6FD] px-2 py-0.5 text-xs font-semibold text-[#315D7A]">
                        12 × 6 inch
                      </p>
                      <p className="mt-3 text-lg font-semibold text-[#153b60]">
                        From ₹{trendingWoodenCalendar.price.toLocaleString('en-IN')}
                      </p>
                      <button
                        type="button"
                        onClick={() => handlePersonalizeProduct(trendingWoodenCalendar)}
                        className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#153b60] text-sm font-semibold text-white"
                      >
                        Personalize
                      </button>
                    </div>
                  </article>
                ) : null}
                {trendingDoubleSideFrame ? (
                  <article className="overflow-hidden rounded-[26px] border border-[#dce9f5] bg-white shadow-[0_18px_48px_rgba(21,59,96,0.07)]">
                    <button
                      type="button"
                      onClick={() => handlePersonalizeProduct(trendingDoubleSideFrame)}
                      className="block w-full overflow-hidden bg-white"
                      aria-label="View Double Side Frame"
                    >
                      <img
                        src={trendingDoubleSideFrame.image}
                        alt="Double Side Frame with two photos"
                        className="h-64 w-full object-cover transition duration-500 hover:scale-105 sm:h-72"
                      />
                    </button>
                    <div className="p-4 sm:p-5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7792a9]">
                        {trendingDoubleSideFrame.category}
                      </p>
                      <h3 className="mt-2 min-h-[3.5rem] font-display text-[1.35rem] leading-tight text-[#153b60]">
                        {trendingDoubleSideFrame.name}
                      </h3>
                      <p className="mt-2 w-fit rounded-full border border-[#D4E5F2] bg-[#EDF6FD] px-2 py-0.5 text-xs font-semibold text-[#315D7A]">
                        2 photos · 1 frame
                      </p>
                      <p className="mt-3 text-lg font-semibold text-[#153b60]">
                        From ₹{trendingDoubleSideFrame.price.toLocaleString('en-IN')}
                      </p>
                      <label className="mt-3 block text-xs font-semibold text-[#315D7A]">
                        Sizes
                        <select
                          value={trendingFrameSize}
                          onChange={(event) => setTrendingFrameSize(event.target.value)}
                          className="mt-2 min-h-11 w-full rounded-xl border border-[#D9E7EF] bg-white px-3 py-2 text-sm text-[#153b60]"
                        >
                          <option value="">Select a size</option>
                          {trendingDoubleSideFrame.sizeOptions.map((option) => (
                            <option key={option.label} value={option.label}>
                              {option.label} · ₹{option.price.toLocaleString('en-IN')}
                            </option>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        onClick={() => handlePersonalizeProduct(trendingDoubleSideFrame)}
                        className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#153b60] text-sm font-semibold text-white"
                      >
                        Personalize
                      </button>
                    </div>
                  </article>
                ) : null}
                </div>
                <button type="button" onClick={() => scrollTrendingCarousel(1)} aria-label="Next trending gifts" className="trending-gifts-arrow trending-gifts-arrow--right">›</button>
              </div>
            ) : null}
            <ShopByBudget
              selectedBudgetRange={selectedBudgetRange}
              onSelectBudget={(range) => {
                if (range.id === 'under-99') {
                  setSelectedCategory('All');
                  setSelectedBudgetRange(null);
                  navigate('/gifts-under-99');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  return;
                }
                if (range.id === '100-299') {
                  setSelectedCategory('All');
                  setSelectedBudgetRange(null);
                  navigate('/gifts-100-to-299');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  return;
                }
                if (range.id === '300-599') {
                  setSelectedCategory('All');
                  setSelectedBudgetRange(null);
                  navigate('/gifts-300-to-599');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  return;
                }
                setSelectedCategory('All');
                setSelectedBudgetRange(range);
              }}
            />
            <div className="mt-10 mb-8 text-center sm:mt-14 sm:mb-12">
              <h2 className="font-display text-[clamp(2rem,8vw,3rem)] leading-tight text-[#183B56]">
                  {selectedBudgetRange
                    ? selectedBudgetRange.amount
                      ? `Gifts under ₹${selectedBudgetRange.amount}`
                      : `Gifts ${selectedBudgetRange.label}`
                    : 'Our Collections'}
              </h2>
            </div>

            {filteredProducts.length ? (
              <ProductCatalogue
                products={filteredProducts}
                onAddToBag={handleAddToBag}
                onPersonalize={handlePersonalizeProduct}
              />
            ) : (
              <div className="mx-auto max-w-xl rounded-3xl border border-[#D9E7EF] bg-white/80 px-6 py-10 text-center shadow-[0_20px_60px_rgba(24,59,86,0.06)] sm:px-10">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A9874D]">A little more to explore</p>
                <h3 className="mt-3 font-display text-2xl text-[#183B56]">No gifts in this price range yet</h3>
                <p className="mt-3 text-sm leading-6 text-[#667B88]">
                  Browse all available gifts to find something special.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBudgetRange(null);
                    setSelectedCategory('All');
                  }}
                  className="mt-6 rounded-full bg-[#183B56] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#087CC1]"
                >
                  Browse all gifts
                </button>
              </div>
            )}
          </div>
        </section>

        <section id="occasions" className="overflow-hidden bg-[#F8FBFF] py-10 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <BestSellersCarousel
              products={bestSellingProducts}
              wishlistIds={wishlistIds}
              onToggleWishlist={toggleWishlist}
              onProductClick={handlePersonalizeProduct}
            />
            <PremiumGiftFinder
              products={products}
              onAddToBag={handleAddToBag}
              onViewProduct={setSelectedProduct}
            />
            <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-4 sm:mt-10 lg:grid-cols-2 lg:gap-6">
              {[
                {
                  title: 'Farewell Gifts',
                  description: 'Make their next chapter unforgettable.',
                  buttonLabel: 'Shop farewell gifts',
                  message: "Hi, I'm looking for a farewell gift.",
                  image: '/farewell-gifts-banner.png',
                  background: 'from-[#EAF7FC] via-[#F2F5FF] to-[#EFEAFF]',
                  imageAlt: 'Blue farewell gift box, keepsake mug, and graduation scroll',
                },
                {
                  title: 'Return Gifts',
                  description: 'Thank your guests with thoughtful return gifts.',
                  buttonLabel: 'Shop return gifts',
                  to: '/combos',
                  message: "Hi, I'm looking for return gifts for my guests.",
                  image: '/return-gifts-banner.png',
                  background: 'from-[#EAF7FC] via-[#F2F5FF] to-[#EFEAFF]',
                  imageAlt: 'Blue thank-you gift bags arranged with white flowers',
                },
              ].map((card) => (
                <article
                  key={card.title}
                  className={`gift-promo-card group relative isolate flex min-h-[250px] overflow-hidden rounded-[24px] border border-[#9bc8e8]/55 bg-gradient-to-br ${card.background} p-6 shadow-[0_18px_48px_rgba(24,59,86,0.13)] ring-1 ring-white/80 transition duration-300 hover:-translate-y-1 hover:border-[#75b6e3] hover:shadow-[0_28px_64px_rgba(24,59,86,0.2)] sm:min-h-[290px] sm:rounded-[30px] sm:p-8`}
                >
                  <div className="relative z-10 flex w-[58%] flex-col items-start justify-center sm:w-[55%]">
                    <h3 className="font-display text-[clamp(1.7rem,4vw,2.7rem)] font-medium uppercase leading-tight tracking-wide text-[#102D44]">
                      {card.title}
                    </h3>
                    <p className="mt-3 max-w-[19rem] text-sm leading-6 text-[#183B56] sm:mt-4 sm:text-base sm:leading-7">
                      {card.description}
                    </p>
                    {card.to ? (
                      <Link
                        to={card.to}
                        className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#183B56] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#087CC1] sm:mt-7 sm:px-6 sm:text-sm"
                      >
                        <ArrowRight size={17} className="shrink-0 text-[#80E5A3]" />
                        {card.buttonLabel}
                      </Link>
                    ) : whatsappNumber ? (
                      <a
                        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(card.message)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#183B56] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#087CC1] sm:mt-7 sm:px-6 sm:text-sm"
                      >
                        <MessageCircle size={17} className="shrink-0 text-[#80E5A3]" />
                        {card.buttonLabel}
                      </a>
                    ) : (
                      <span
                        aria-disabled="true"
                        title="WhatsApp number not configured"
                        className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#183B56]/60 px-4 py-3 text-xs font-semibold text-white sm:mt-7 sm:px-6 sm:text-sm"
                      >
                        <MessageCircle size={17} className="shrink-0 text-[#80E5A3]" />
                        {card.buttonLabel}
                      </span>
                    )}
                  </div>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex w-[47%] items-center justify-center sm:w-[45%]">
                    <img
                      src={card.image}
                      alt={card.imageAlt}
                      className="h-[88%] w-[90%] object-contain drop-shadow-[0_18px_18px_rgba(24,59,86,0.16)] transition duration-500 group-hover:scale-105"
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <CustomerReviews />

        <section className="mx-auto max-w-7xl px-4 py-14 sm:py-20 lg:px-8 lg:py-24">
          <div className="rounded-[28px] bg-[linear-gradient(135deg,#dff3fb,#edf8ff_51%,#fff9f1)] p-5 shadow-[0_30px_90px_rgba(24,59,86,0.08)] sm:rounded-[38px] sm:p-8 md:p-12">
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div className="relative flex justify-center">
                <div className="absolute left-8 top-4 h-28 w-28 rounded-full bg-[#87CEEB]/30 blur-3xl" />
                <div className="relative h-[200px] w-[200px] rounded-[28px] bg-[linear-gradient(135deg,#fef9f2,#eaf7fc)] p-4 shadow-[0_30px_80px_rgba(24,59,86,0.12)] sm:h-[240px] sm:w-[240px] sm:rounded-[32px]">
                  <div className="flex h-full items-center justify-center rounded-[24px] border border-[#D9E7EF] bg-white/70 text-[#183B56]">
                    <img
                      src="/Lina's Mr & Mrs Gifts Logo.png"
                      alt="Lina's Mr & Mrs Gifts"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5d7383]">Stay in the loop</p>
                <div className="mt-7 grid max-w-md grid-cols-4 gap-2 sm:mt-8 sm:gap-4" role="group" aria-label="Contact and social links">
                  {[
                    {
                      label: 'Email',
                      Icon: Mail,
                      href: gmailComposeUrl(publicStoreSettings?.contactEmail || contactConfig.email),
                      external: true,
                    },
                    {
                      label: 'Instagram',
                      brandIcon: siInstagram,
                      useInstagramGradient: true,
                      href: safeSocialUrl(contactConfig.instagramUrl, ['instagram.com', 'www.instagram.com']),
                      external: true,
                    },
                    {
                      label: 'WhatsApp',
                      brandIcon: siWhatsapp,
                      href: contactConfig.whatsapp ? `https://wa.me/${contactConfig.whatsapp}` : '',
                      external: true,
                    },
                    {
                      label: 'YouTube',
                      brandIcon: siYoutube,
                      href: safeSocialUrl(contactConfig.youtubeUrl, ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']),
                      external: true,
                    },
                  ].map(({ label, Icon, brandIcon, useInstagramGradient, href, external }) => {
                    const content = (
                      <>
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D9E7EF] bg-white/80 shadow-[0_2px_6px_rgba(24,59,86,0.12)] transition duration-300 group-hover:border-[#87BCE7] group-hover:bg-white group-hover:shadow-[0_4px_9px_rgba(24,59,86,0.16)] sm:h-14 sm:w-14">
                          {Icon ? (
                            <Icon size={24} strokeWidth={1.8} className="text-[#183B56]" aria-hidden="true" />
                          ) : (
                            <SimpleBrandIcon icon={brandIcon} size={24} useInstagramGradient={useInstagramGradient} />
                          )}
                        </span>
                        <span className="text-[10px] font-medium text-[#546F82] sm:text-xs">{label}</span>
                      </>
                    );

                    return href ? (
                      <a
                        key={label}
                        href={href}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                        aria-label={label}
                        className="group flex min-w-0 flex-col items-center gap-2"
                      >
                        {content}
                      </a>
                    ) : (
                      <span
                        key={label}
                        aria-disabled="true"
                        aria-label={`${label} link not configured`}
                        title={`${label} link not configured`}
                        className="group flex min-w-0 cursor-not-allowed flex-col items-center gap-2"
                      >
                        {content}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <footer id="contact" className="border-t border-[#183B56] bg-[#102D44] text-[#EAF7FC]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 lg:grid-cols-[1.1fr_0.8fr_0.8fr_1.1fr] lg:px-8">
          <div>
            <Logo />
            <p className="mt-6 max-w-xs text-sm leading-7 text-[#cfe0eb]">
              Thoughtful gifting for life&apos;s most meaningful moments — made to feel personal, warm, and beautifully memorable.
            </p>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#87CEEB]">Shop</p>
            <ul className="mt-5 space-y-3 text-sm text-[#EAF7FC]">
              <li><a href="#featured-products">Gift Hampers</a></li>
              <li><Link to="/personalized">Personalized Gifts</Link></li>
              <li><a href="#categories">Occasion Gifts</a></li>
              <li><a href="#featured-products">Corporate Gifts</a></li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#87CEEB]">Support</p>
            <ul className="mt-5 space-y-3 text-sm text-[#EAF7FC]">
              <li><Link to="/contact">Contact Us</Link></li>
              <li><a href="#">Newsletter</a></li>
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Terms</a></li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#87CEEB]">Contact</p>
            <ul className="mt-5 space-y-3 text-sm text-[#EAF7FC]">
              <li>{publicStoreSettings?.contactEmail || contactConfig.email || 'Business email not configured'}</li>
              <li>{publicStoreSettings?.contactPhone || contactConfig.phone || 'Business phone not configured'}</li>
              <li>{publicStoreSettings?.address || contactConfig.address || 'Shop address not configured'}</li>
            </ul>
            <div className="mt-6 flex items-center gap-3 text-[#EAF7FC]">
              <a href="#" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10"><Camera size={16} /></a>
              <a href="#" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10"><TrendingUp size={16} /></a>
              <a href="#" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10"><ShoppingBag size={16} /></a>
            </div>
          </div>
        </div>
        <div className="border-t border-white/15 py-5">
          <p className="text-center text-sm text-[#cfe0eb]">
            © 2026 {publicStoreSettings?.storeName || "Lina's Mr & Mrs Gifts"}. All rights reserved.
          </p>
        </div>
      </footer>

      <SearchOverlay
        isOpen={searchOpen}
        query={searchTerm}
        setQuery={setSearchTerm}
        results={searchResults}
        onClose={() => setSearchOpen(false)}
        onQuickView={setSelectedProduct}
        onPersonalize={handlePersonalizeProduct}
        onAddToBag={handleAddToBag}
      />
      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setCartOpen(false);
          navigate('/checkout');
        }}
      />
      <WishlistDrawer
        isOpen={wishlistOpen}
        items={wishlistProducts}
        onClose={() => setWishlistOpen(false)}
        onRemove={toggleWishlist}
        onAddToBag={handleAddToBag}
        onPersonalize={handlePersonalizeProduct}
      />
      <QuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
        onCustomizeProduct={(customProduct) => {
          setSelectedProduct(null);
          navigate(`/personalized/${customProduct.id}`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
      <PersonalizeModal
        isOpen={customiseOpen}
        nameInput={designName}
        setNameInput={setDesignName}
        messageInput={designMessage}
        setMessageInput={setDesignMessage}
        onClose={() => setCustomiseOpen(false)}
        onSave={() => setCustomiseOpen(false)}
      />
      <AccountAuthModal isOpen={accountOpen} onClose={() => setAccountOpen(false)} />
    </div>
  );
}

export default HomePage;
