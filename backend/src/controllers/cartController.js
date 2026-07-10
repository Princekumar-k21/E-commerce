const cartService = require('../services/cartService');

class CartController {
  async getCart(req, res, next) {
    try {
      const cart = await cartService.getCart(req.user._id);
      res.status(200).json({
        status: 'success',
        data: { cart },
      });
    } catch (err) {
      next(err);
    }
  }

  async addToCart(req, res, next) {
    try {
      const { productId, quantity } = req.body;
      const cart = await cartService.addToCart(req.user._id, productId, quantity);
      
      res.status(200).json({
        status: 'success',
        message: 'Product added to cart.',
        data: { cart },
      });
    } catch (err) {
      next(err);
    }
  }

  async updateQuantity(req, res, next) {
    try {
      const { productId, quantity } = req.body;
      const cart = await cartService.updateQuantity(req.user._id, productId, quantity);

      res.status(200).json({
        status: 'success',
        message: 'Cart quantity updated.',
        data: { cart },
      });
    } catch (err) {
      next(err);
    }
  }

  async removeFromCart(req, res, next) {
    try {
      const { productId } = req.params;
      const cart = await cartService.removeFromCart(req.user._id, productId);

      res.status(200).json({
        status: 'success',
        message: 'Product removed from cart.',
        data: { cart },
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new CartController();
