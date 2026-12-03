import mongoose from 'mongoose';

const adminSessionSchema = new mongoose.Schema(
  {
    adminUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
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

const AdminSession = mongoose.models.AdminSession
  || mongoose.model('AdminSession', adminSessionSchema);

export default AdminSession;
