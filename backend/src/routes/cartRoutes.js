const express = require('express');
const cartController = require('../controllers/cartController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Cart is accessible only to logged-in users
router.use(protect);

router.route('/')
  .get(cartController.getCart)
  .post(cartController.addToCart)
  .patch(cartController.updateQuantity);

router.delete('/:productId', cartController.removeFromCart);

module.exports = router;
