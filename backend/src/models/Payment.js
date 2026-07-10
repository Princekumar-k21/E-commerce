const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
    },
    gateway: {
      type: String,
      enum: ['Stripe', 'Razorpay', 'COD'],
      required: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Captured', 'Failed', 'Refunded'],
      default: 'Pending',
    },
    transactionId: {
      type: String,
      sparse: true, // Allow multiple null values for COD before transaction ID is assigned
      unique: true,
    },
    refundId: {
      type: String,
      default: '',
    },
    receipt: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ order: 1 });
paymentSchema.index({ transactionId: 1 });

const Payment = mongoose.model('Payment', paymentSchema);
module.exports = Payment;
