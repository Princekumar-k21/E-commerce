const Review = require('../models/Review');

class ReviewRepository {
  async findByProductId(productId, page = 1, limit = 10) {
    const skip = (Number(page) - 1) * Number(limit);
    const reviews = await Review.find({ product: productId })
      .populate('customer', 'name avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    const total = await Review.countDocuments({ product: productId });

    return {
      reviews,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
    };
  }

  async create(reviewData) {
    return await Review.create(reviewData);
  }

  async delete(id, customerId) {
    return await Review.findOneAndDelete({ _id: id, customer: customerId });
  }

  async checkCustomerReviewedProduct(productId, customerId) {
    return await Review.findOne({ product: productId, customer: customerId });
  }
}

module.exports = new ReviewRepository();
