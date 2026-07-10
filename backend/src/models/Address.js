const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide an address label (e.g. Home, Office)'],
      trim: true,
    },
    street: {
      type: String,
      required: [true, 'Please provide street address'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'Please provide city'],
      trim: true,
    },
    state: {
      type: String,
      required: [true, 'Please provide state/region'],
      trim: true,
    },
    postalCode: {
      type: String,
      required: [true, 'Please provide postal code/ZIP'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Please provide country'],
      trim: true,
      default: 'India',
    },
    phoneNumber: {
      type: String,
      required: [true, 'Please provide contact number for delivery'],
      trim: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to ensure only one default address exists per user
addressSchema.pre('save', async function (next) {
  if (this.isDefault) {
    // Set isDefault to false for all other addresses belonging to this user
    await this.constructor.updateMany(
      { user: this.user, _id: { $ne: this._id } },
      { $set: { isDefault: false } }
    );
  }
  next();
});

const Address = mongoose.model('Address', addressSchema);
module.exports = Address;
