const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

const router = express.Router();

// Enforce admin permissions globally for these routes
router.use(protect, restrictTo('admin'));

// Platform reporting
router.get('/analytics', adminController.getAnalytics);

// User listings & status overrides
router.get('/users', adminController.getUsers);
router.patch('/users/status', adminController.updateUserStatus);

// Seller application lists and actions
router.get('/sellers/pending', adminController.getPendingSellers);
router.post('/sellers/verify', adminController.approveSeller);

// CMS: Categories CRUD
router.post('/categories', adminController.createCategory);
router.patch('/categories/:id', adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

// CMS: Brands CRUD
router.post('/brands', adminController.createBrand);
router.patch('/brands/:id', adminController.updateBrand);
router.delete('/brands/:id', adminController.deleteBrand);

// CMS: Coupons CRUD
router.post('/coupons', adminController.createCoupon);
router.patch('/coupons/:id', adminController.updateCoupon);
router.delete('/coupons/:id', adminController.deleteCoupon);

module.exports = router;
