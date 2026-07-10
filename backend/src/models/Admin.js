const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Admin must be linked to a User account'],
      unique: true,
    },
    superAdmin: {
      type: Boolean,
      default: false,
    },
    permissions: {
      type: [String],
      default: ['manage_sellers', 'manage_customers', 'manage_categories', 'manage_brands', 'manage_coupons', 'view_reports'],
    },
  },
  {
    timestamps: true,
  }
);

const Admin = mongoose.model('Admin', adminSchema);
module.exports = Admin;
