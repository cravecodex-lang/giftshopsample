import mongoose from 'mongoose';

const adminAuditLogSchema = new mongoose.Schema(
  {
    adminUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
      index: true,
    },
    action: {
      type: String,
      required: true,
      maxlength: 100,
    },
    ipAddress: {
      type: String,
      maxlength: 64,
      default: '',
    },
    userAgent: {
      type: String,
      maxlength: 500,
      default: '',
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

const AdminAuditLog = mongoose.models.AdminAuditLog
  || mongoose.model('AdminAuditLog', adminAuditLogSchema);

export default AdminAuditLog;
