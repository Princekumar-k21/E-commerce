const reviewRepository = require('../repositories/reviewRepository');
const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/appError');

class ReviewService {
  async getProductReviews(productId, page, limit) {
    return await reviewRepository.findByProductId(productId, page, limit);
  }

  async addReview(customerId, reviewData) {
    const { productId, rating, title, comment } = reviewData;

    // Verify product exists
    const product = await productRepository.findById(productId);
    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    // Check if user already reviewed this product
    const existingReview = await reviewRepository.checkCustomerReviewedProduct(productId, customerId);
    if (existingReview) {
      throw new AppError('You have already reviewed this product. You can delete the previous review first.', 400);
    }

    return await reviewRepository.create({
      product: productId,
      customer: customerId,
      rating,
      title,
      comment,
    });
  }

  async deleteReview(reviewId, customerId) {
    const review = await reviewRepository.delete(reviewId, customerId);
    if (!review) {
      throw new AppError('Review not found or unauthorized to delete.', 404);
    }
    return review;
  }
}

module.exports = new ReviewService();
