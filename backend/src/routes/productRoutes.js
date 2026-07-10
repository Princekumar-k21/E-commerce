const express = require('express');
const productController = require('../controllers/productController');
const reviewController = require('../controllers/reviewController');

const router = express.Router();

// Public routes for product listing and details
router.get('/', productController.getProducts);
router.get('/slug/:slug', productController.getProductBySlug);
router.get('/:id', productController.getProductDetails);

// Nested reviews endpoint
router.get('/:productId/reviews', reviewController.getProductReviews);

module.exports = router;
