import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import { products as featuredProducts } from '../src/data/mockData.js';
import { ourCollectionProducts } from '../src/data/ourCollectionProducts.js';
import { personalizedProducts } from '../src/data/personalizedData.js';
import ContactEnquiry from './models/ContactEnquiry.js';

const app = express();
const port = Number(process.env.PORT) || 5000;
const catalogSources = {
  featured: featuredProducts,
  collections: ourCollectionProducts,
  personalized: personalizedProducts,
};
const allProducts = [...new Map(
  Object.values(catalogSources).flat().map((product) => [product.id, product]),
).values()];

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));

app.get('/api/products', (request, response) => {
  const { catalog = 'all', search = '', category, sort = 'featured' } = request.query;
  const allowedCatalogs = ['all', ...Object.keys(catalogSources)];
  const allowedSorts = ['featured', 'price-asc', 'price-desc', 'rating', 'name'];

  if (typeof catalog !== 'string' || !allowedCatalogs.includes(catalog)) {
    return response.status(400).json({ error: 'Choose a valid product catalog.' });
  }
  if (typeof search !== 'string' || search.length > 100) {
    return response.status(400).json({ error: 'Search must be 100 characters or fewer.' });
  }
  if (category !== undefined && (typeof category !== 'string' || category.length > 80)) {
    return response.status(400).json({ error: 'Choose a valid product category.' });
  }
  if (typeof sort !== 'string' || !allowedSorts.includes(sort)) {
    return response.status(400).json({ error: 'Choose a valid product sort order.' });
  }

  const parsePrice = (value, label) => {
    if (value === undefined) return { value: undefined };
    if (typeof value !== 'string' || value.trim() === '') {
      return { error: `${label} must be a non-negative number.` };
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0) {
      return { error: `${label} must be a non-negative number.` };
    }
    return { value: parsed };
  };
  const minPriceResult = parsePrice(request.query.minPrice, 'Minimum price');
  const maxPriceResult = parsePrice(request.query.maxPrice, 'Maximum price');
  if (minPriceResult.error) return response.status(400).json({ error: minPriceResult.error });
  if (maxPriceResult.error) return response.status(400).json({ error: maxPriceResult.error });
  if (
    minPriceResult.value !== undefined
    && maxPriceResult.value !== undefined
    && minPriceResult.value > maxPriceResult.value
  ) {
    return response.status(400).json({ error: 'Minimum price cannot exceed maximum price.' });
  }

  const sourceProducts = catalog === 'all' ? allProducts : catalogSources[catalog];
  const term = search.trim().toLowerCase();
  const products = sourceProducts.filter((product) => {
    const matchesSearch = !term
      || `${product.name} ${product.category} ${product.description ?? ''} ${product.badge ?? ''}`
        .toLowerCase()
        .includes(term);
    const matchesCategory = !category
      || product.categoryId === category
      || product.category === category
      || product.menuCategoryId === category;
    const matchesMinPrice = minPriceResult.value === undefined || product.price >= minPriceResult.value;
    const matchesMaxPrice = maxPriceResult.value === undefined || product.price <= maxPriceResult.value;
    return matchesSearch && matchesCategory && matchesMinPrice && matchesMaxPrice;
  });

  products.sort((first, second) => {
    if (sort === 'price-asc') return first.price - second.price;
    if (sort === 'price-desc') return second.price - first.price;
    if (sort === 'rating') return (second.rating ?? 0) - (first.rating ?? 0);
    if (sort === 'name') return first.name.localeCompare(second.name);
    return 0;
  });

  return response.json({ items: products, total: products.length, catalog });
});

app.get('/api/products/:id', (request, response) => {
  const product = allProducts.find((item) => item.id === request.params.id);
  if (!product) return response.status(404).json({ error: 'We could not find that gift.' });
  return response.json({ item: product });
});

app.post('/api/contact', async (request, response) => {
  const body = request.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return response.status(400).json({ error: 'Please submit a valid contact enquiry.' });
  }

  const enquiry = new ContactEnquiry({
    fullName: body.fullName,
    email: body.email,
    phone: body.phone,
    subject: body.subject,
    message: body.message,
  });

  try {
    await enquiry.validate();
  } catch (error) {
    if (error.name === 'ValidationError') {
      return response.status(400).json({
        error: 'Please check the contact details and message, then try again.',
      });
    }
    console.error('Contact enquiry validation failed.', error);
    return response.status(500).json({ error: 'We could not validate your enquiry.' });
  }

  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({
      error: 'The enquiry service is temporarily unavailable. Please try again later.',
    });
  }

  try {
    await enquiry.save();
    return response.status(201).json({ message: 'Thank you. Your message has been received.' });
  } catch (error) {
    console.error('Contact enquiry could not be saved.', error);
    return response.status(500).json({ error: 'We could not save your message. Please try again.' });
  }
});

app.use((error, request, response, _next) => {
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Your message is too large. Please shorten it and try again.' });
  }
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return response.status(400).json({ error: 'Please submit valid JSON contact details.' });
  }
  console.error('Unexpected API error.', error);
  return response.status(500).json({ error: 'The service encountered an error.' });
});

if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI).catch(() => {
    console.error('MongoDB connection failed. Contact enquiries cannot be stored until it is available.');
  });
} else {
  console.error('MONGODB_URI is not configured. Contact enquiries will return a service-unavailable response.');
}

app.listen(port, () => {
  console.log(`Contact API listening on port ${port}.`);
});
