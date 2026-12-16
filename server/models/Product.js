import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true, maxlength: 120, unique: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 160 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    categoryId: { type: String, trim: true, maxlength: 80 },
    catalog: { type: String, enum: ['featured', 'collections', 'personalized', 'newArrivals'], default: 'collections' },
    price: { type: Number, required: true, min: 0, max: 10000000 },
    originalPrice: { type: Number, min: 0, max: 10000000, default: null },
    description: { type: String, trim: true, maxlength: 4000, default: '' },
    image: { type: String, trim: true, maxlength: 1500000, default: '' },
    images: { type: [String], default: [] },
    sku: { type: String, trim: true, maxlength: 80, default: '' },
    stock: { type: Number, min: 0, default: null },
    lowStockThreshold: { type: Number, min: 0, default: 10 },
    trackInventory: { type: Boolean, default: false },
    isInStock: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false },
);

productSchema.index({ isActive: 1, categoryId: 1, sortOrder: 1 });
productSchema.index({ isNewArrival: 1 });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

export default Product;
