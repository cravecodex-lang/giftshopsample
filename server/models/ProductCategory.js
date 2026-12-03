import mongoose from 'mongoose';

const productCategorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true, maxlength: 80, unique: true },
    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    subtitle: { type: String, trim: true, maxlength: 240, default: '' },
    image: { type: String, trim: true, maxlength: 2048, default: '' },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false },
);

const ProductCategory = mongoose.models.ProductCategory
  || mongoose.model('ProductCategory', productCategorySchema);

export default ProductCategory;
