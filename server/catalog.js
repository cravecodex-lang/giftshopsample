import { products as featuredProducts } from '../src/data/mockData.js';
import { ourCollectionProducts } from '../src/data/ourCollectionProducts.js';
import { categoryOnlyProducts } from '../src/data/categoryOnlyProducts.js';
import { personalizedProducts } from '../src/data/personalizedData.js';
import { bestSellingProducts } from '../src/data/bestSellingProducts.js';
import { giftCategories } from '../src/data/giftCategories.js';

const defaultProductImage = '/gift-box-3d.png';
const excludedNewArrivalProductIds = new Set([
  'photo-clock-c25cfdc9',
  'eye-portrait-silver-pendant-duo-98d49627',
  'acrylic-print-mockup-767c91f6',
  'acrylic-print-mockup-370dac0c',
  'photo-frame',
]);

export const catalogSources = {
  featured: featuredProducts,
  collections: ourCollectionProducts,
  personalized: personalizedProducts,
  bestSellers: bestSellingProducts,
  newArrivals: [
    {
      id: 'mini-album-keychain',
      name: 'Mini Album Keychain',
      category: 'Personalized Accessories',
      price: 150,
      originalPrice: null,
      image: '/mini-album-keychain.png',
      imageAlt: 'Transparent mini photo album keychain with multiple pictures.',
      description: 'A compact mini photo album keychain that holds multiple personalised pictures.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'customised-badges',
      name: 'Customised Badges',
      category: 'Personalized Accessories',
      price: 15,
      originalPrice: null,
      image: '/customised-badges.png',
      imageAlt: 'Customised Best Teacher Ever pin badges.',
      description: 'Personalised round pin badges available from Rs 15.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'chocolate-explosion-box',
      name: 'Chocolate Explosion Box',
      category: 'Gift Hampers',
      price: 1299,
      originalPrice: null,
      image: '/chocolate-explosion-box.png',
      imageAlt: 'Blue glitter chocolate explosion box with chocolates and photo panels.',
      description: 'A chocolate explosion box with personalised photo panels and chocolates.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'bunny-bag',
      name: 'Bunny Bag',
      category: 'Personalized Accessories',
      price: 200,
      originalPrice: null,
      image: '/bunny-bag.png',
      imageAlt: 'Brown fluffy bunny-shaped shoulder bag.',
      description: 'A cute fluffy bunny-shaped shoulder bag with a gold chain.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'customised-makeup-kit-box',
      name: 'Customised Makeup Kit Box',
      category: 'Personalized Keepsakes',
      price: 1499,
      originalPrice: null,
      image: '/customised-makeup-kit-box.png',
      imageAlt: 'Pink LED personalised makeup organiser kit box.',
      description: 'A customised LED makeup organiser box with compartments and personalised artwork.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'heart-return-gift-box',
      name: 'Heart Return Gift Box',
      category: 'Return Gifts',
      price: 20,
      originalPrice: null,
      image: '/heart-return-gift-box.png',
      imageAlt: 'Decorative heart-shaped wedding return gift boxes.',
      description: 'Heart-shaped wedding return gift boxes available from Rs 20.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'indian-doll-return-gift',
      name: 'Indian Doll Return Gift',
      category: 'Return Gifts',
      price: 20,
      originalPrice: null,
      image: '/indian-doll-return-gift.png',
      imageAlt: 'Decorative Indian doll made with a silk skirt and beads.',
      description: 'A traditional Indian doll return gift available from Rs 20.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'ring-photo-prints',
      name: 'Ring Photo Prints',
      category: 'Photo Gifts',
      price: 399,
      originalPrice: null,
      image: '/ring-photo-prints.png',
      imageAlt: 'Stack of birthday ring photo prints with a metal binder.',
      description: 'A personalised ring-bound set of birthday photo prints.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'magic-mug',
      name: 'Magic Mug',
      category: 'Personalized Accessories',
      price: 599,
      originalPrice: null,
      image: '/magic-mug.png',
      imageAlt: 'Heat-sensitive magic mug showing personalised couple photos.',
      description: 'A personalised heat-sensitive magic mug that reveals photos when filled with hot liquid.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'acrylic-cutout-frame',
      name: 'Acrylic Cutout Frames',
      category: 'Photo Gifts',
      price: 599,
      originalPrice: null,
      image: '/acrylic-cutout-frame.png',
      imageAlt: 'Acrylic cutout family frame with personalised person-shaped photo panels.',
      description: 'A personalised acrylic cutout family frame with multiple photo-shaped panels.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'photo-ladder-box',
      name: 'Photo Ladder Box',
      category: 'Photo Gifts',
      price: 499,
      originalPrice: null,
      image: '/photo-ladder-box.png',
      imageAlt: 'Purple heart-shaped photo ladder box with multiple personalised photographs.',
      description: 'A purple heart-shaped photo ladder box with multiple personalised picture panels.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'customised-name-photo-3d-model',
      name: 'Customised Name and Photo 3D Model',
      category: 'Personalized Keepsakes',
      price: 1499,
      originalPrice: null,
      image: '/customised-name-photo-3d-model.png',
      imageAlt: 'Custom 3D couple model with names, heart frame and crowns.',
      description: 'A personalised name and photo 3D model featuring a couple, heart and crown details.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'iris-hidden-photo-keychain',
      name: 'Iris Keychain',
      category: 'Personalized Accessories',
      price: 399,
      originalPrice: null,
      image: '/iris-hidden-photo-keychain.png',
      imageAlt: 'Hidden photo rotating iris keychain with a couple photograph.',
      description: 'A hidden photo iris keychain that reveals a personalised couple photograph when opened or rotated.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'pocket-magazine',
      name: 'Pocket Magazine',
      category: 'Personalized Keepsakes',
      price: 599,
      originalPrice: null,
      image: '/pocket-magazine.png',
      imageAlt: 'Stacked personalised birthday pocket magazines with couple photographs.',
      description: 'A customised pocket magazine set with personalised birthday memories and photographs.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'customised-photo-globe',
      name: 'Customised Photo Globe',
      category: 'Personalized Keepsakes',
      price: 1899,
      originalPrice: null,
      image: '/customised-photo-globe.png',
      imageAlt: 'Customised transparent globe filled with personalised family photographs.',
      description: 'A personalised photo globe decorated with a collage of custom family photographs.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: '3d-butterfly-photo-frame',
      name: '3D Photo Frame',
      category: 'Photo Gifts',
      price: 899,
      originalPrice: null,
      image: '/3d-butterfly-photo-frame.png',
      imageAlt: '3D wedding anniversary photo frame decorated with colourful butterflies.',
      description: 'A customised 3D photo frame decorated with butterflies and floral anniversary elements.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'helmet-keychains',
      name: 'Helmet Keychains',
      category: 'Personalized Accessories',
      price: 35,
      originalPrice: null,
      image: '/helmet-keychains.png',
      imageAlt: 'Red racing helmet keychain with a silver chain.',
      description: 'A compact helmet-shaped keychain with a durable metal chain.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'thumb-print-keychain',
      name: 'Thumb Print Keychain',
      category: 'Personalized Accessories',
      price: 69,
      originalPrice: null,
      image: '/thumb-print-keychain.png',
      imageAlt: 'Golden round thumb print heart keychain.',
      description: 'A personalised golden round keychain with a thumb print heart design.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: '3d-model',
      name: '3D Models',
      category: 'Personalized Keepsakes',
      price: 1499,
      originalPrice: null,
      image: '/3d-model.png',
      imageAlt: 'Custom 3D Chief Minister desk model with name and Tamil Nadu emblem.',
      description: 'A personalised 3D desk model featuring a name plate, emblem and decorative accessories.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'customised-photo-bouquet',
      name: 'Customised Photo Bouquet',
      category: 'Photo Gifts',
      price: 999,
      originalPrice: null,
      image: '/customised-photo-bouquet.png',
      imageAlt: 'Black and pink customised photo bouquet with family pictures and flowers.',
      description: 'A personalised photo bouquet decorated with family photographs, flowers and a pink ribbon.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'blessing-tree-art',
      name: 'Blessing Tree Art',
      category: 'Personalized Keepsakes',
      price: 999,
      originalPrice: null,
      image: '/blessing-tree-art.png',
      imageAlt: 'Wedding blessing tree art with red fingerprint leaves and couple names.',
      description: 'A personalised wedding blessing tree artwork with names, date and decorative heart details.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'school-notebook-labels',
      name: 'School Notebook Labels',
      category: 'Personalized Accessories',
      price: 299,
      originalPrice: null,
      image: '/school-notebook-labels.png',
      imageAlt: 'Pink personalised school notebook name labels with a child photo.',
      description: 'Personalised school notebook labels with name, class and subject fields.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: '3d-photo-frame',
      name: '3D Photo Frame',
      category: 'Photo Gifts',
      price: 1500,
      originalPrice: null,
      image: '/3d-photo-frame.png',
      imageAlt: 'Decorative 3D family photo frame with blue flowers and pearls.',
      description: 'A customised 3D family photo frame with floral decorations and pearl details.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'kinder-joy-bouquet',
      name: 'Kinder Joy Bouquet',
      category: 'Gift Hampers',
      price: 599,
      originalPrice: null,
      image: '/kinder-joy-bouquet.png',
      imageAlt: 'Pink Kinder Joy bouquet with roses and a gift wrapper.',
      description: 'A playful Kinder Joy bouquet with pink roses and decorative wrapping.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'pearl-frame',
      name: 'Pearl Frame',
      category: 'Photo Gifts',
      price: 999,
      originalPrice: null,
      image: '/pearl-frame.png',
      imageAlt: 'Illuminated red pearl photo frame with a collage of family photographs.',
      description: 'A personalised illuminated photo frame decorated with a cascading pearl design.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'customised-wedding-embroidery-hoop',
      name: 'Customised Wedding Embroidery Hoop',
      category: 'Personalized Keepsakes',
      price: 999,
      originalPrice: null,
      image: '/customised-wedding-embroidery-hoop.png',
      imageAlt: 'Custom wedding embroidery hoop featuring a couple, calendar date and colourful flowers.',
      description: 'A customised embroidered wedding hoop with the couple illustration, wedding date and floral details.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'photo-flip-box',
      name: 'Photo Flip Box',
      category: 'Photo Gifts',
      price: 999,
      originalPrice: null,
      image: '/photo-flip-box.png',
      imageAlt: 'Black photo flip box with rotating couple photographs.',
      description: 'A photo flip box that reveals multiple personalized pictures with a rotating button.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'spinner-photo-frame',
      name: 'Spinner Photo Frame',
      category: 'Photo Gifts',
      price: 999,
      originalPrice: null,
      image: '/spinner-photo-frame.png',
      imageAlt: 'White spinner photo frame with four rotating family picture sections.',
      description: 'A rotating spinner photo frame with multiple personalized family photographs.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'ghibli-art-photo-frame-spotify-qr',
      name: 'Ghibli Art Photo Frame with Spotify QR',
      category: 'Personalized Keepsakes',
      price: 999,
      originalPrice: null,
      image: '/ghibli-art-photo-frame-spotify-qr.png',
      imageAlt: 'Ghibli-style couple art photo frame with Happy Birthday message and Spotify QR code.',
      description: 'A personalized Ghibli-style art photo frame with a birthday message and Spotify QR code.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: 'eye-photo-frame-spotify-code',
      name: 'Eye Photo Frame with Spotify Code',
      category: 'Personalized Keepsakes',
      price: 399,
      originalPrice: null,
      image: '/eye-photo-frame-spotify-code.png',
      imageAlt: 'Eye portrait photo frame with couple names and a Spotify music code.',
      description: 'A personalized eye photo frame with names and a Spotify music code.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
    {
      id: '3d-culputre',
      name: '3D Culputre',
      category: 'Personalized Keepsakes',
      price: 999,
      originalPrice: null,
      image: '/3d-culputre.png',
      imageAlt: '3D sculpture gift with Eiffel Tower and personalized family photos.',
      description: 'A personalized 3D sculpture gift with family photos and an Eiffel Tower centerpiece.',
      isNewArrival: true,
      isInStock: true,
      catalog: 'newArrivals',
    },
  ],
};

export const staticProducts = [...new Map(
  [...Object.values(catalogSources).flat(), ...categoryOnlyProducts].map((product) => [product.id, product]),
).values()];

export const staticProductsById = new Map(staticProducts.map((product) => [product.id, product]));
export const staticCategoriesById = new Map(giftCategories.map((category) => [category.id, category]));

export function prepareNewArrivalProduct(product) {
  return { ...product, catalog: 'newArrivals', isNewArrival: true };
}

function withProductDefaults(product) {
  const uploadedImage = /^data:image\/(?:jpeg|png|webp);base64,/.test(product.image || '');
  const imageVersion = Date.parse(product.updatedAt);
  return {
    ...product,
    image: uploadedImage
      ? `/api/products/${encodeURIComponent(product.id)}/image${Number.isFinite(imageVersion) ? `?v=${imageVersion}` : ''}`
      : product.image?.trim() || defaultProductImage,
    isInStock: typeof product.isInStock === 'boolean'
      ? product.isInStock
      : !product.trackInventory || Number(product.stock) > 0,
  };
}

export function filterNewArrivals(products) {
  return products.filter((product) => (
    product.isNewArrival === true && !excludedNewArrivalProductIds.has(product.id)
  ));
}

export function belongsToCatalog(product, catalog, sourceIds) {
  return sourceIds.has(product.id)
    || (catalog !== 'collections' && !staticProductsById.has(product.id) && product.catalog === catalog);
}

export function mergeProductCatalog(storedProducts, { includeInactive = false } = {}) {
  const overrides = new Map(storedProducts.map((product) => [product.id, product]));
  const merged = staticProducts
    .map((product) => ({ ...product, ...overrides.get(product.id), id: product.id }))
    .filter((product) => includeInactive || product.isActive !== false)
    .map(withProductDefaults);
  const staticIds = new Set(staticProductsById.keys());

  return [
    ...merged,
    ...storedProducts
      .filter((product) => !staticIds.has(product.id) && (includeInactive || product.isActive !== false))
      .map(withProductDefaults),
  ];
}

export function mergeCategoryCatalog(storedCategories, { includeInactive = false } = {}) {
  const overrides = new Map(storedCategories.map((category) => [category.id, category]));
  const merged = giftCategories
    .map((category) => ({ ...category, ...overrides.get(category.id), id: category.id }))
    .filter((category) => includeInactive || category.isActive !== false);
  const staticIds = new Set(staticCategoriesById.keys());

  const withCategoryImageUrl = (category) => {
    const uploadedImage = /^data:image\/(?:jpeg|png|webp);base64,/.test(category.image || '');
    const imageVersion = Date.parse(category.updatedAt);
    return {
      ...category,
      image: uploadedImage
        ? `/api/categories/${encodeURIComponent(category.id)}/image${Number.isFinite(imageVersion) ? `?v=${imageVersion}` : ''}`
        : category.image || '',
    };
  };

  return [
    ...merged.map(withCategoryImageUrl),
    ...storedCategories
      .filter((category) => !staticIds.has(category.id) && (includeInactive || category.isActive !== false))
      .map(withCategoryImageUrl),
  ];
}
