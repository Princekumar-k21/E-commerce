const orderService = require('../services/orderService');

class OrderController {
  async checkoutPreview(req, res, next) {
    try {
      const { shippingAddress, couponCode } = req.body;
      const preview = await orderService.checkoutPreview(req.user._id, shippingAddress, couponCode);

      res.status(200).json({
        status: 'success',
        data: { preview },
      });
    } catch (err) {
      next(err);
    }
  }

  async placeOrder(req, res, next) {
    try {
      const { shippingAddress, paymentMethod, couponCode } = req.body;
      const data = await orderService.placeOrder(req.user._id, {
        shippingAddress,
        paymentMethod,
        couponCode,
      });

      res.status(201).json({
        status: 'success',
        message: 'Order created successfully.',
        data,
      });
    } catch (err) {
      next(err);
    }
  }

  async verifyPayment(req, res, next) {
    try {
      const { orderId, transactionId, status } = req.body;
      const result = await orderService.verifyPayment(orderId, transactionId, status);

      res.status(200).json({
        status: 'success',
        message: 'Payment verified and processed successfully.',
        data: { order: result.order },
      });
    } catch (err) {
      next(err);
    }
  }

  async getMyOrders(req, res, next) {
    try {
      const { page, limit } = req.query;
      const data = await orderService.getMyOrders(req.user._id, page, limit);

      res.status(200).json({
        status: 'success',
        results: data.orders.length,
        total: data.total,
        pages: data.pages,
        currentPage: data.currentPage,
        data: { orders: data.orders },
      });
    } catch (err) {
      next(err);
    }
  }

  async getOrderDetails(req, res, next) {
    try {
      const order = await orderService.getOrderDetails(req.params.id, req.user._id);

      res.status(200).json({
        status: 'success',
        data: { order },
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new OrderController();
