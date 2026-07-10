const cartRepository = require('../repositories/cartRepository');
const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/appError');

class CartService {
  /**
   * Fetch customer's cart, creating one if not exists
   */
  async getCart(customerId) {
    let cart = await cartRepository.findByCustomerId(customerId);
    if (!cart) {
      cart = await cartRepository.create(customerId);
    }
    return cart;
  }

  /**
   * Add a product to customer's cart
   */
  async addToCart(customerId, productId, quantity = 1) {
    const product = await productRepository.findById(productId);
    if (!product || product.status !== 'active') {
      throw new AppError('Product is not available for purchase.', 404);
    }

    if (product.countInStock < quantity) {
      throw new AppError(`Only ${product.countInStock} items left in stock.`, 400);
    }

    let cart = await this.getCart(customerId);

    // Check if item already exists in cart
    const itemIndex = cart.items.findIndex((item) => item.product._id.toString() === productId);

    if (itemIndex > -1) {
      const newQty = cart.items[itemIndex].quantity + Number(quantity);
      if (product.countInStock < newQty) {
        throw new AppError(`Cannot add more. Only ${product.countInStock} items available in stock.`, 400);
      }
      cart.items[itemIndex].quantity = newQty;
    } else {
      cart.items.push({ product: productId, quantity: Number(quantity) });
    }

    return await cartRepository.update(customerId, cart.items);
  }

  /**
   * Update quantity of an item in cart
   */
  async updateQuantity(customerId, productId, quantity) {
    if (quantity < 1) {
      throw new AppError('Quantity must be at least 1.', 400);
    }

    const product = await productRepository.findById(productId);
    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    if (product.countInStock < quantity) {
      throw new AppError(`Only ${product.countInStock} items left in stock.`, 400);
    }

    const cart = await this.getCart(customerId);
    const itemIndex = cart.items.findIndex((item) => item.product._id.toString() === productId);

    if (itemIndex === -1) {
      throw new AppError('Item not found in cart.', 404);
    }

    cart.items[itemIndex].quantity = Number(quantity);
    return await cartRepository.update(customerId, cart.items);
  }

  /**
   * Remove item from cart
   */
  async removeFromCart(customerId, productId) {
    const cart = await this.getCart(customerId);
    cart.items = cart.items.filter((item) => item.product._id.toString() !== productId);
    return await cartRepository.update(customerId, cart.items);
  }
}

module.exports = new CartService();
