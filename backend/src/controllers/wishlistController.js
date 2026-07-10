const wishlistService = require('../services/wishlistService');

class WishlistController {
  async getWishlist(req, res, next) {
    try {
      const wishlist = await wishlistService.getWishlist(req.user._id);
      res.status(200).json({
        status: 'success',
        data: { wishlist },
      });
    } catch (err) {
      next(err);
    }
  }

  async addToWishlist(req, res, next) {
    try {
      const { productId } = req.body;
      const wishlist = await wishlistService.addToWishlist(req.user._id, productId);

      res.status(200).json({
        status: 'success',
        message: 'Product added to wishlist.',
        data: { wishlist },
      });
    } catch (err) {
      next(err);
    }
  }

  async removeFromWishlist(req, res, next) {
    try {
      const { productId } = req.params;
      const wishlist = await wishlistService.removeFromWishlist(req.user._id, productId);

      res.status(200).json({
        status: 'success',
        message: 'Product removed from wishlist.',
        data: { wishlist },
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new WishlistController();
