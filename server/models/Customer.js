import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    accountType: {
      type: String,
      enum: ['wholesale', 'retailer'],
      default: 'retailer',
    },
    hasAccount: { type: Boolean, default: false },
    orderCount: { type: Number, default: 0, min: 0 },
    lifetimeValue: { type: Number, default: 0, min: 0 },
    lastOrderAt: { type: Date, default: null },
    latestAddress: {
      address: { type: String, trim: true, maxlength: 500 },
      city: { type: String, trim: true, maxlength: 100 },
      postalCode: { type: String, trim: true, maxlength: 12 },
    },
  },
  { timestamps: true, versionKey: false },
);

customerSchema.index({ lastOrderAt: -1 });

const Customer = mongoose.models.Customer || mongoose.model('Customer', customerSchema);

export default Customer;
