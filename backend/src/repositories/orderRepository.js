const Order = require('../models/Order');

class OrderRepository {
  async findById(id) {
    return await Order.findById(id)
      .populate('customer', 'name email')
      .populate('items.product')
      .populate('items.seller');
  }

  async create(orderData) {
    return await Order.create(orderData);
  }

  async findByCustomerId(customerId, page = 1, limit = 10) {
    const skip = (Number(page) - 1) * Number(limit);
    const orders = await Order.find({ customer: customerId })
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    const total = await Order.countDocuments({ customer: customerId });

    return {
      orders,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
    };
  }

  /**
   * Find orders containing items sold by a specific seller
   */
  async findBySellerId(sellerId, page = 1, limit = 10) {
    const skip = (Number(page) - 1) * Number(limit);
    
    // Find orders where at least one item belongs to the seller
    const orders = await Order.find({ 'items.seller': sellerId })
      .populate('customer', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    const total = await Order.countDocuments({ 'items.seller': sellerId });

    return {
      orders,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
    };
  }

  async updateStatus(id, status) {
    return await Order.findByIdAndUpdate(
      id,
      { orderStatus: status },
      { new: true, runValidators: true }
    );
  }

  async updatePaymentStatus(id, paymentStatus) {
    return await Order.findByIdAndUpdate(
      id,
      { paymentStatus },
      { new: true }
    );
  }
}

module.exports = new OrderRepository();
