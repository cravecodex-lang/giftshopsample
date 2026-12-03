import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'store' },
    storeName: { type: String, required: true, trim: true, maxlength: 120, default: "Lina's Mr & Mrs Gifts" },
    contactEmail: { type: String, trim: true, maxlength: 254, default: '' },
    contactPhone: { type: String, trim: true, maxlength: 30, default: '' },
    address: { type: String, trim: true, maxlength: 500, default: '' },
    workingHours: { type: String, trim: true, maxlength: 200, default: '' },
    shippingFee: { type: Number, min: 0, default: 0 },
    freeShippingThreshold: { type: Number, min: 0, default: 0 },
    allowCashOnDelivery: { type: Boolean, default: true },
    allowRazorpay: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

const StoreSettings = mongoose.models.StoreSettings || mongoose.model('StoreSettings', storeSettingsSchema);

export default StoreSettings;
