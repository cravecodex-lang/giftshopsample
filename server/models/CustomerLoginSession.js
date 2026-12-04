import mongoose from 'mongoose';

const customerLoginSessionSchema = new mongoose.Schema(
  {
    customerLogin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CustomerLogin',
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    userAgent: {
      type: String,
      maxlength: 500,
      default: '',
    },
    ipAddress: {
      type: String,
      maxlength: 64,
      default: '',
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  { timestamps: true, versionKey: false },
);

const CustomerLoginSession = mongoose.models.CustomerLoginSession
  || mongoose.model('CustomerLoginSession', customerLoginSessionSchema);

export default CustomerLoginSession;
