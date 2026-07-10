const couponService = require('../services/couponService');

class CouponController {
  async validateCoupon(req, res, next) {
    try {
      const { code, cartValue } = req.body;
      const calc = await couponService.validateCoupon(code, cartValue, req.user._id);

      res.status(200).json({
        status: 'success',
        message: 'Coupon code applied successfully.',
        data: { details: calc },
      });
    } catch (err) {
      next(err);
    }
  }

  async getCoupons(req, res, next) {
    try {
      const coupons = await couponService.getCoupons();
      res.status(200).json({
        status: 'success',
        results: coupons.length,
        data: { coupons },
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new CouponController();
