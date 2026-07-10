const Cart = require('../models/Cart');

class CartRepository {
  async findByCustomerId(customerId) {
    return await Cart.findOne({ customer: customerId }).populate('items.product');
  }

  async create(customerId) {
    return await Cart.create({ customer: customerId, items: [] });
  }

  async update(customerId, items) {
    return await Cart.findOneAndUpdate(
      { customer: customerId },
      { items },
      { new: true, runValidators: true }
    ).populate('items.product');
  }

  async clear(customerId) {
    return await Cart.findOneAndUpdate(
      { customer: customerId },
      { items: [] },
      { new: true }
    );
  }
}

module.exports = new CartRepository();
