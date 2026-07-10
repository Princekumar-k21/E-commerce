const couponRepository = require('../repositories/couponRepository');
const AppError = require('../utils/appError');

class CouponService {
  /**
   * Validate if a coupon is valid and return discount calculations
   */
  async validateCoupon(code, cartValue, customerId) {
    const coupon = await couponRepository.findByCode(code);
    if (!coupon) {
      throw new AppError('Coupon code not found.', 404);
    }

    if (!coupon.isValid()) {
      throw new AppError('This coupon code is inactive or has expired.', 400);
    }

    if (cartValue < coupon.minCartValue) {
      throw new AppError(`Minimum order value to use this coupon is INR ${coupon.minCartValue}.`, 400);
    }

    // Check if the user has already used the coupon
    const alreadyUsed = coupon.usedBy.some((id) => id.toString() === customerId.toString());
    if (alreadyUsed) {
      throw new AppError('You have already applied this coupon code.', 400);
    }

    // Calculate discount value
    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = (cartValue * coupon.discountValue) / 100;
      if (coupon.maxDiscountAmount > 0 && discount > coupon.maxDiscountAmount) {
        discount = coupon.maxDiscountAmount;
      }
    } else {
      discount = coupon.discountValue;
    }

    // Cap discount to cart value itself
    if (discount > cartValue) {
      discount = cartValue;
    }

    return {
      couponId: coupon._id,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount: discount,
    };
  }

  async getCoupons() {
    return await couponRepository.findAll();
  }
}

module.exports = new CouponService();
