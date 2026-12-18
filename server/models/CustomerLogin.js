import mongoose from 'mongoose';

const customerLoginSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    passwordHash: {
      type: String,
      select: false,
    },
    googleId: {
      type: String,
      trim: true,
    },
    accountType: {
      type: String,
      enum: ['wholesale', 'retailer'],
      default: 'retailer',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    lockedUntil: {
      type: Date,
      default: null,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true, versionKey: false },
);

customerLoginSchema.index({ googleId: 1 }, { unique: true, sparse: true });

const CustomerLogin = mongoose.models.CustomerLogin
  || mongoose.model('CustomerLogin', customerLoginSchema, 'customerlogin');

export default CustomerLogin;
