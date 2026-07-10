const Wishlist = require('../models/Wishlist');

class WishlistRepository {
  async findByCustomerId(customerId) {
    return await Wishlist.findOne({ customer: customerId }).populate('products');
  }

  async create(customerId) {
    return await Wishlist.create({ customer: customerId, products: [] });
  }

  async addProduct(customerId, productId) {
    return await Wishlist.findOneAndUpdate(
      { customer: customerId },
      { $addToSet: { products: productId } },
      { new: true, upsert: true }
    ).populate('products');
  }

  async removeProduct(customerId, productId) {
    return await Wishlist.findOneAndUpdate(
      { customer: customerId },
      { $pull: { products: productId } },
      { new: true }
    ).populate('products');
  }
}

module.exports = new WishlistRepository();
