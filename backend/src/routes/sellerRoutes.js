const express = require('express');
const sellerController = require('../controllers/sellerController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

const router = express.Router();

// All seller actions require a logged-in session
router.use(protect);

// Registration endpoint (Customer applying to become a seller)
router.post('/register', sellerController.registerSeller);

// Seller dashboard endpoints (restricted to seller accounts only)
router.use(restrictTo('seller'));

router.get('/analytics', sellerController.getDashboardAnalytics);

// Product Management CRUD
router.route('/products')
  .get(sellerController.getProducts)
  .post(sellerController.createProduct);

router.route('/products/:id')
  .patch(sellerController.updateProduct)
  .delete(sellerController.deleteProduct);

// Order & Operations management
router.get('/orders', sellerController.getOrders);
router.patch('/orders/:id/status', sellerController.updateOrderStatus);

// Returns management
router.get('/returns', sellerController.getReturnRequests);
router.patch('/returns/:id/handle', sellerController.handleReturnRequest);

module.exports = router;
