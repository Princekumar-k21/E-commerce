const wishlistRepository = require('../repositories/wishlistRepository');
const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/appError');

class WishlistService {
  async getWishlist(customerId) {
    let wishlist = await wishlistRepository.findByCustomerId(customerId);
    if (!wishlist) {
      wishlist = await wishlistRepository.create(customerId);
    }
    return wishlist;
  }

  async addToWishlist(customerId, productId) {
    const product = await productRepository.findById(productId);
    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    return await wishlistRepository.addProduct(customerId, productId);
  }

  async removeFromWishlist(customerId, productId) {
    return await wishlistRepository.removeProduct(customerId, productId);
  }
}

module.exports = new WishlistService();
