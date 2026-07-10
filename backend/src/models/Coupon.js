const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Please provide coupon code'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [3, 'Coupon code must be at least 3 characters'],
      maxlength: [20, 'Coupon code cannot exceed 20 characters'],
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: [true, 'Please provide discount type (percentage or fixed)'],
    },
    discountValue: {
      type: Number,
      required: [true, 'Please provide discount value'],
      min: [0, 'Discount value cannot be negative'],
    },
    minCartValue: {
      type: Number,
      default: 0,
      min: [0, 'Minimum cart value cannot be negative'],
    },
    maxDiscountAmount: {
      type: Number,
      default: 0, // 0 means no cap for fixed value, or it is the maximum cap for percentage discount
    },
    startDate: {
      type: Date,
      required: [true, 'Please provide start date'],
    },
    endDate: {
      type: Date,
      required: [true, 'Please provide expiration date'],
      validate: {
        validator: function (value) {
          return this.startDate <= value;
        },
        message: 'Expiration date must be after start date',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    usedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Method to validate if coupon is expired or inactive
couponSchema.methods.isValid = function () {
  const now = new Date();
  return this.isActive && now >= this.startDate && now <= this.endDate;
};

const Coupon = mongoose.model('Coupon', couponSchema);
module.exports = Coupon;
