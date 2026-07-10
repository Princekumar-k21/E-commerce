const express = require('express');
const orderController = require('../controllers/orderController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/preview', orderController.checkoutPreview);
router.post('/place', orderController.placeOrder);
router.post('/verify-payment', orderController.verifyPayment);
router.get('/my-orders', orderController.getMyOrders);
router.get('/:id', orderController.getOrderDetails);

module.exports = router;
