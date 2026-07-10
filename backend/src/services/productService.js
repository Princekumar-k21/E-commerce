const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/appError');

class ProductService {
  async getProducts(queryObj) {
    return await productRepository.findActive(queryObj);
  }

  async getProductBySlug(slug) {
    const product = await productRepository.findBySlug(slug);
    if (!product) {
      throw new AppError('Product not found or has been disabled.', 404);
    }
    return product;
  }

  async getProductById(id) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new AppError('Product not found.', 404);
    }
    return product;
  }
}

module.exports = new ProductService();
