const Coupon = require('../models/Coupon');

class CouponRepository {
  async findByCode(code) {
    return await Coupon.findOne({ code: code.toUpperCase() });
  }

  async findById(id) {
    return await Coupon.findById(id);
  }

  async findAll() {
    return await Coupon.find({});
  }

  async create(couponData) {
    return await Coupon.create(couponData);
  }

  async update(id, updateData) {
    return await Coupon.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
  }

  async delete(id) {
    return await Coupon.findByIdAndDelete(id);
  }
}

module.exports = new CouponRepository();
