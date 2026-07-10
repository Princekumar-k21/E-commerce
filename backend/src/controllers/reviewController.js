const reviewService = require('../services/reviewService');

class ReviewController {
  async getProductReviews(req, res, next) {
    try {
      const { productId } = req.params;
      const { page, limit } = req.query;
      const data = await reviewService.getProductReviews(productId, page, limit);

      res.status(200).json({
        status: 'success',
        results: data.reviews.length,
        total: data.total,
        pages: data.pages,
        currentPage: data.currentPage,
        data: { reviews: data.reviews },
      });
    } catch (err) {
      next(err);
    }
  }

  async addReview(req, res, next) {
    try {
      const review = await reviewService.addReview(req.user._id, {
        productId: req.body.productId,
        rating: req.body.rating,
        title: req.body.title,
        comment: req.body.comment,
      });

      res.status(201).json({
        status: 'success',
        message: 'Review submitted successfully.',
        data: { review },
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteReview(req, res, next) {
    try {
      await reviewService.deleteReview(req.params.id, req.user._id);

      res.status(200).json({
        status: 'success',
        message: 'Review deleted successfully.',
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ReviewController();
