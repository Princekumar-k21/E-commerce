const Product = require('../models/Product');
const Order = require('../models/Order');
const Return = require('../models/Return');
const AppError = require('../utils/appError');

class SellerService {
  /**
   * Get Seller Dashboard Analytics
   */
  async getDashboardAnalytics(sellerId) {
    // 1) Total Products Count
    const totalProducts = await Product.countDocuments({ seller: sellerId });

    // 2) Aggregated Order Sales statistics
    // Find all completed/captured orders containing items of this seller
    const orderStats = await Order.aggregate([
      { $match: { 'items.seller': sellerId } },
      {
        $project: {
          items: {
            $filter: {
              input: '$items',
              as: 'item',
              cond: { $eq: ['$$item.seller', sellerId] },
            },
          },
          paymentStatus: 1,
        },
      },
      { $unwind: '$items' },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: {
              $cond: [
                { $eq: ['$paymentStatus', 'Completed'] },
                { $multiply: ['$items.price', '$items.quantity'] },
                0,
              ],
            },
          },
          totalUnitsSold: { $sum: '$items.quantity' },
        },
      },
    ]);

    const revenue = orderStats.length > 0 ? orderStats[0].totalRevenue : 0;
    const unitsSold = orderStats.length > 0 ? orderStats[0].totalUnitsSold : 0;

    // 3) Total Order Count
    const totalOrders = await Order.countDocuments({ 'items.seller': sellerId });

    // 4) Top Selling Products
    const topProducts = await Order.aggregate([
      { $match: { 'items.seller': sellerId } },
      { $unwind: '$items' },
      { $match: { 'items.seller': sellerId } },
      {
        $group: {
          _id: '$items.product',
          name: { $first: '$items.name' },
          price: { $first: '$items.price' },
          soldCount: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { soldCount: -1 } },
      { $limit: 5 },
    ]);

    return {
      totalProducts,
      totalOrders,
      revenue,
      unitsSold,
      topProducts,
    };
  }

  /**
   * Seller Product CRUD Actions
   */
  async getSellerProducts(sellerId) {
    return await Product.find({ seller: sellerId }).populate('category brand');
  }

  async addSellerProduct(sellerId, productData) {
    return await Product.create({
      ...productData,
      seller: sellerId,
    });
  }

  async updateSellerProduct(productId, sellerId, updateData) {
    const product = await Product.findOne({ _id: productId, seller: sellerId });
    if (!product) {
      throw new AppError('Product not found or unauthorized access.', 404);
    }

    Object.keys(updateData).forEach((key) => {
      product[key] = updateData[key];
    });

    return await product.save();
  }

  async deleteSellerProduct(productId, sellerId) {
    const product = await Product.findOneAndDelete({ _id: productId, seller: sellerId });
    if (!product) {
      throw new AppError('Product not found or unauthorized access.', 404);
    }
    return product;
  }

  /**
   * Order Management for Seller
   */
  async getSellerOrders(sellerId) {
    return await Order.find({ 'items.seller': sellerId })
      .populate('customer', 'name email')
      .sort('-createdAt');
  }

  async updateSellerOrderStatus(orderId, sellerId, status) {
    const order = await Order.findOne({ _id: orderId, 'items.seller': sellerId });
    if (!order) {
      throw new AppError('Order not found or unauthorized access.', 404);
    }

    order.orderStatus = status;
    if (status === 'Delivered') {
      order.deliveredAt = new Date();
    }
    await order.save();
    return order;
  }

  /**
   * Return Requests Routing for Seller
   */
  async getReturnRequests(sellerId) {
    return await Return.find({ seller: sellerId })
      .populate('order')
      .populate('items.product');
  }

  async handleReturnRequest(returnId, sellerId, action, rejectionReason = '') {
    const returnReq = await Return.findOne({ _id: returnId, seller: sellerId });
    if (!returnReq) {
      throw new AppError('Return request not found.', 404);
    }

    if (action === 'approve') {
      returnReq.status = 'Approved';
      // In real scenario, refund trigger goes here
    } else if (action === 'reject') {
      returnReq.status = 'Rejected';
      returnReq.rejectionReason = rejectionReason;
    }

    await returnReq.save();
    return returnReq;
  }
}

module.exports = new SellerService();
