const express = require('express');
const couponController = require('../controllers/couponController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', couponController.getCoupons);
router.post('/validate', couponController.validateCoupon);

module.exports = router;
