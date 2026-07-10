const Payment = require('../models/Payment');

class PaymentRepository {
  async create(paymentData) {
    return await Payment.create(paymentData);
  }

  async findByOrderId(orderId) {
    return await Payment.findOne({ order: orderId });
  }

  async findByTransactionId(transactionId) {
    return await Payment.findOne({ transactionId });
  }

  async updateStatus(transactionId, status, refundId = '') {
    const update = { status };
    if (refundId) {
      update.refundId = refundId;
    }
    return await Payment.findOneAndUpdate(
      { transactionId },
      update,
      { new: true }
    );
  }
}

module.exports = new PaymentRepository();
