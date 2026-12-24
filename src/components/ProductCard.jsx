import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Star } from 'lucide-react';

const ProductCard = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToBag,
  onViewProduct,
  animationDelay = 0,
  variant = 'card',
}) => {
  const isCatalogStyle = variant === 'catalog';
  const discount = product.originalPrice ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, delay: animationDelay }}
      whileHover={{ y: isCatalogStyle ? -3 : -8 }}
      className={isCatalogStyle
        ? 'group flex h-full flex-col'
        : 'group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E7EFF4] bg-white shadow-[0_24px_60px_rgba(12,36,52,0.06)] sm:rounded-[24px]'}
    >
      <div className={`relative overflow-hidden ${isCatalogStyle ? 'aspect-square rounded-2xl' : ''}`}>
        {onViewProduct ? (
          <button type="button" onClick={() => onViewProduct(product)} className="block w-full text-left">
            <img
              src={product.image}
              onError={(event) => {
                if (event.currentTarget.dataset.fallbackApplied) return;
                event.currentTarget.dataset.fallbackApplied = 'true';
                event.currentTarget.src = '/gift-box-3d.png';
              }}
              alt={product.name}
              className={isCatalogStyle
                ? 'aspect-square w-full object-cover transition duration-500 group-hover:scale-[1.03]'
                : 'h-36 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-48 lg:h-52'}
            />
          </button>
        ) : (
          <img
            src={product.image}
            alt={product.name}
            className={isCatalogStyle
              ? 'aspect-square w-full object-cover transition duration-500 group-hover:scale-[1.03]'
              : 'h-36 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-48 lg:h-52'}
          />
        )}
        {product.badge && !isCatalogStyle ? (
          <span className="absolute left-2 top-2 rounded-full bg-[#183B56] px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-white sm:left-4 sm:top-4 sm:text-[10px] sm:tracking-[0.18em]">
            {product.badge}
          </span>
        ) : null}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-white/80 text-[#183B56] backdrop-blur-sm transition hover:scale-105 sm:right-4 sm:top-4 sm:h-10 sm:w-10"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart className={isWishlisted ? 'fill-[#183B56] text-[#183B56]' : ''} size={16} />
        </button>
      </div>

      {isCatalogStyle ? (
        <div className="flex flex-1 flex-col items-center px-1 pt-2 text-center">
          <h3 className="line-clamp-2 font-display text-sm font-semibold leading-tight text-[#243746] sm:min-h-10 sm:text-base">
            {onViewProduct ? (
              <button type="button" onClick={() => onViewProduct(product)}>{product.name}</button>
            ) : product.name}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:mt-1">
            {product.originalPrice ? (
              <span className="text-xs text-[#D35A67] line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
            ) : null}
            <span className="text-sm font-semibold text-[#183B56]">₹{product.price.toLocaleString('en-IN')}</span>
            <button
              type="button"
              onClick={() => onAddToBag(product)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#183B56] transition hover:bg-[#EAF4FA]"
              aria-label={`Add ${product.name} to bag`}
              title={`Add ${product.name} to bag`}
            >
              <ShoppingCart size={15} />
            </button>
          </div>
        </div>
      ) : (
      <div className="flex flex-1 flex-col p-3 sm:p-4 lg:p-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-[#5d7383] sm:mb-3">
          <span className="min-w-0 truncate text-[9px] font-medium uppercase tracking-[0.1em] sm:text-[11px] sm:tracking-[0.2em]">{product.category}</span>
          <div className="flex items-center gap-1 text-[#D6B77A]">
            <Star size={12} fill="currentColor" />
            <Star size={12} fill="currentColor" />
            <Star size={12} fill="currentColor" />
            <Star size={12} fill="currentColor" />
            <Star size={12} fill="currentColor" className="opacity-40" />
          </div>
        </div>

        <h3 className="line-clamp-2 min-h-[2.5rem] font-display text-base leading-tight text-[#183B56] sm:text-lg lg:text-xl">
          {onViewProduct ? (
            <button type="button" onClick={() => onViewProduct(product)} className="text-left">{product.name}</button>
          ) : product.name}
        </h3>

        <div className="mt-3 flex min-h-8 flex-wrap items-center gap-2 sm:mt-4 sm:gap-3">
          <span className="text-base font-semibold text-[#183B56] sm:text-lg">₹{product.price.toLocaleString('en-IN')}</span>
          {product.originalPrice ? (
            <>
              <span className="text-sm text-slate-400 line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
              <span className="rounded-full bg-[#EAF7FC] px-2 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#183B56]">
                {discount}% OFF
              </span>
            </>
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4 sm:gap-3 sm:pt-6">
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D9E7EF] bg-white text-[#183B56] transition hover:border-[#87CEEB] hover:text-[#087CC1] sm:h-11 sm:w-11"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart size={18} className={isWishlisted ? 'fill-[#183B56] text-[#183B56]' : ''} />
          </button>
          <button
            type="button"
            onClick={() => onAddToBag(product)}
            className="inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-full bg-[#183B56] px-2 py-2 text-[10px] font-medium text-white transition hover:bg-[#234d72] sm:h-12 sm:min-w-[120px] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <ShoppingCart size={14} />
            Add to Bag
          </button>
        </div>
      </div>
      )}
    </motion.article>
  );
};

export default ProductCard;
