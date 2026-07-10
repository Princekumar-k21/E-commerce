const sellerService = require('../services/sellerService');
const Seller = require('../models/Seller');
const AppError = require('../utils/appError');

/**
 * Helper to retrieve Seller Profile linked to User
 */
const getSellerProfile = async (userId) => {
  const seller = await Seller.findOne({ user: userId });
  if (!seller) {
    throw new AppError('Seller profile not found. Please complete seller registration.', 404);
  }
  return seller;
};

class SellerController {
  async getDashboardAnalytics(req, res, next) {
    try {
      const seller = await getSellerProfile(req.user._id);
      const analytics = await sellerService.getDashboardAnalytics(seller._id);

      res.status(200).json({
        status: 'success',
        data: { analytics },
      });
    } catch (err) {
      next(err);
    }
  }

  async getProducts(req, res, next) {
    try {
      const seller = await getSellerProfile(req.user._id);
      const products = await sellerService.getSellerProducts(seller._id);

      res.status(200).json({
        status: 'success',
        results: products.length,
        data: { products },
      });
    } catch (err) {
      next(err);
    }
  }

  async createProduct(req, res, next) {
    try {
      const seller = await getSellerProfile(req.user._id);
      const product = await sellerService.addSellerProduct(seller._id, req.body);

      res.status(201).json({
        status: 'success',
        message: 'Product created successfully.',
        data: { product },
      });
    } catch (err) {
      next(err);
    }
  }

  async updateProduct(req, res, next) {
    try {
      const seller = await getSellerProfile(req.user._id);
      const product = await sellerService.updateSellerProduct(req.params.id, seller._id, req.body);

      res.status(200).json({
        status: 'success',
        message: 'Product updated successfully.',
        data: { product },
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteProduct(req, res, next) {
    try {
      const seller = await getSellerProfile(req.user._id);
      await sellerService.deleteSellerProduct(req.params.id, seller._id);

      res.status(200).json({
        status: 'success',
        message: 'Product deleted successfully.',
      });
    } catch (err) {
      next(err);
    }
  }

  async getOrders(req, res, next) {
    try {
      const seller = await getSellerProfile(req.user._id);
      const orders = await sellerService.getSellerOrders(seller._id);

      res.status(200).json({
        status: 'success',
        results: orders.length,
        data: { orders },
      });
    } catch (err) {
      next(err);
    }
  }

  async updateOrderStatus(req, res, next) {
    try {
      const seller = await getSellerProfile(req.user._id);
      const { status } = req.body;
      const order = await sellerService.updateSellerOrderStatus(req.params.id, seller._id, status);

      res.status(200).json({
        status: 'success',
        message: `Order status updated to ${status}.`,
        data: { order },
      });
    } catch (err) {
      next(err);
    }
  }

  async getReturnRequests(req, res, next) {
    try {
      const seller = await getSellerProfile(req.user._id);
      const returns = await sellerService.getReturnRequests(seller._id);

      res.status(200).json({
        status: 'success',
        results: returns.length,
        data: { returns },
      });
    } catch (err) {
      next(err);
    }
  }

  async handleReturnRequest(req, res, next) {
    try {
      const seller = await getSellerProfile(req.user._id);
      const { action, rejectionReason } = req.body;
      const returnReq = await sellerService.handleReturnRequest(req.params.id, seller._id, action, rejectionReason);

      res.status(200).json({
        status: 'success',
        message: `Return request ${action}ed successfully.`,
        data: { return: returnReq },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Helper register endpoint for customers wishing to become sellers
   */
  async registerSeller(req, res, next) {
    try {
      const { storeName, storeDescription, companyName, companyAddress, taxId, phone, payoutDetails } = req.body;
      
      const existing = await Seller.findOne({ user: req.user._id });
      if (existing) {
        throw new AppError('You have already applied/registered as a seller.', 400);
      }

      const seller = await Seller.create({
        user: req.user._id,
        storeName,
        storeDescription,
        companyName,
        companyAddress,
        taxId,
        phone,
        payoutDetails,
        status: 'pending', // Awaiting Admin approval
      });

      // Update User Role to seller pending phase
      req.user.role = 'seller';
      req.user.status = 'pending_verification';
      await req.user.save({ validateBeforeSave: false });

      res.status(201).json({
        status: 'success',
        message: 'Seller application submitted successfully and is awaiting admin approval.',
        data: { seller },
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new SellerController();
