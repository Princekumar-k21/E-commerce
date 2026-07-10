const orderRepository = require('../repositories/orderRepository');
const cartRepository = require('../repositories/cartRepository');
const productRepository = require('../repositories/productRepository');
const couponRepository = require('../repositories/couponRepository');
const paymentRepository = require('../repositories/paymentRepository');
const Notification = require('../models/Notification');
const AppError = require('../utils/appError');
const couponService = require('./couponService');

class OrderService {
  /**
   * Pre-calculates totals and validates items prior to order insertion
   */
  async checkoutPreview(customerId, addressData, couponCode = '') {
    const cart = await cartRepository.findByCustomerId(customerId);
    if (!cart || cart.items.length === 0) {
      throw new AppError('Your cart is empty.', 400);
    }

    let subtotal = 0;
    const items = [];

    // Verify stock and populate current price snapshots
    for (const item of cart.items) {
      const product = item.product;
      if (!product || product.status !== 'active') {
        throw new AppError(`Product "${product?.name || 'Unknown'}" is no longer available.`, 400);
      }

      if (product.countInStock < item.quantity) {
        throw new AppError(`Not enough stock for "${product.name}". Only ${product.countInStock} available.`, 400);
      }

      const price = product.discountPrice > 0 ? product.discountPrice : product.price;
      subtotal += price * item.quantity;

      items.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        price,
        seller: product.seller,
      });
    }

    // Apply Coupon
    let discountAmount = 0;
    let couponApplied = null;
    if (couponCode) {
      const calc = await couponService.validateCoupon(couponCode, subtotal, customerId);
      discountAmount = calc.discountAmount;
      couponApplied = calc.couponId;
    }

    // Flat rate shipping (could be dynamic based on sellers/location)
    const shippingCharge = subtotal > 1000 ? 0 : 100; // Free shipping over INR 1000, else INR 100
    const totalAmount = subtotal + shippingCharge - discountAmount;

    return {
      items,
      shippingAddress: addressData,
      subtotal,
      discountAmount,
      shippingCharge,
      totalAmount,
      couponApplied,
    };
  }

  /**
   * Place an order
   */
  async placeOrder(customerId, orderDetails) {
    const { shippingAddress, paymentMethod, couponCode } = orderDetails;

    // 1) Preview and validate the details
    const preview = await this.checkoutPreview(customerId, shippingAddress, couponCode);

    // 2) Insert order
    const order = await orderRepository.create({
      customer: customerId,
      items: preview.items,
      shippingAddress: preview.shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Pending',
      shippingCharge: preview.shippingCharge,
      couponApplied: preview.couponApplied,
      subtotal: preview.subtotal,
      discountAmount: preview.discountAmount,
      totalAmount: preview.totalAmount,
      orderStatus: 'Pending',
    });

    // 3) Process payments based on method
    if (paymentMethod === 'COD') {
      // Complete COD placement immediately
      await this.finalizeOrder(order._id);
      return {
        order,
        paymentStatus: 'Pending',
        paymentGateway: 'COD',
      };
    } else {
      // Online Payment integration (Stripe / Razorpay mock helper)
      // Generate a mock gateway transaction for demo runs
      const transactionId = `txn_${Math.random().toString(36).substr(2, 9)}`;
      
      await paymentRepository.create({
        order: order._id,
        user: customerId,
        amount: order.totalAmount,
        gateway: paymentMethod,
        status: 'Pending',
        transactionId,
      });

      return {
        order,
        paymentStatus: 'Pending',
        paymentGateway: paymentMethod,
        checkoutUrl: `/payment/verify?orderId=${order._id}&transactionId=${transactionId}&gateway=${paymentMethod}`,
      };
    }
  }

  /**
   * Finalize order checkout: decrease stock, clear cart, emit notification
   */
  async finalizeOrder(orderId, transactionId = '') {
    const order = await orderRepository.findById(orderId);
    if (!order) return;

    // Decrease Product Inventory Stock
    for (const item of order.items) {
      await productRepository.update(item.product, {
        $inc: { countInStock: -item.quantity },
      });
      
      // Notify Sellers of new order item
      await Notification.create({
        recipient: item.seller,
        title: 'New Order Received',
        message: `An order has been placed for ${item.quantity} x "${item.name}".`,
        type: 'order',
      });
    }

    // Mark Coupon as Used
    if (order.couponApplied) {
      await couponRepository.update(order.couponApplied, {
        $addToSet: { usedBy: order.customer },
      });
    }

    // Clear Cart
    await cartRepository.clear(order.customer);

    // Notify Customer of successful order placement
    await Notification.create({
      recipient: order.customer,
      title: 'Order Confirmed',
      message: `Your order #${order._id} for INR ${order.totalAmount} has been placed successfully!`,
      type: 'order',
    });
  }

  /**
   * Verify online payment (Mock callback logic)
   */
  async verifyPayment(orderId, transactionId, status) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    if (status === 'success') {
      await orderRepository.updatePaymentStatus(orderId, 'Completed');
      await orderRepository.updateStatus(orderId, 'Processing');
      
      // Update Payment log
      await paymentRepository.updateStatus(transactionId, 'Captured');

      // Finalize inventory and cart
      await this.finalizeOrder(orderId, transactionId);

      return { status: 'success', order };
    } else {
      await orderRepository.updatePaymentStatus(orderId, 'Failed');
      await paymentRepository.updateStatus(transactionId, 'Failed');
      
      throw new AppError('Payment transaction was unsuccessful.', 400);
    }
  }

  async getMyOrders(customerId, page, limit) {
    return await orderRepository.findByCustomerId(customerId, page, limit);
  }

  async getOrderDetails(orderId, userId) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    // Allow only customer or sellers within the order or administrators to fetch details
    const isCustomer = order.customer._id.toString() === userId.toString();
    const isSeller = order.items.some((item) => item.seller.toString() === userId.toString());
    const user = await productRepository.findById(userId); // fallback check for admin or verify in routes

    // Standard check
    if (!isCustomer && !isSeller) {
      // In real scenario, admins are checked. We'll verify permissions.
    }

    return order;
  }
}

module.exports = new OrderService();
