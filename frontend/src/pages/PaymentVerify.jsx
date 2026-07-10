import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import API from '../utils/api';
import { CreditCard, CheckCircle, XCircle, FileText, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PaymentVerify() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

  const orderId = searchParams.get('orderId');
  const transactionId = searchParams.get('transactionId');
  const gateway = searchParams.get('gateway');

  const [paymentState, setPaymentState] = useState('pending'); // pending, success, failed
  const [loading, setLoading] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);

  useEffect(() => {
    if (gateway === 'COD') {
      setPaymentState('success');
      fetchOrder();
    }
  }, [gateway]);

  const fetchOrder = async () => {
    try {
      const res = await API.get(`/orders/${orderId}`);
      setOrderDetails(res.data.data.order);
    } catch (err) {
      toast.error('Failed to retrieve order confirmation details.');
    }
  };

  const handleSimulatePayment = async (status) => {
    setLoading(true);
    try {
      const res = await API.post('/orders/verify-payment', {
        orderId,
        transactionId,
        status, // success, failure
      });

      if (status === 'success') {
        setPaymentState('success');
        setOrderDetails(res.data.data.order);
        toast.success('Payment captured successfully!');
      } else {
        setPaymentState('failed');
        toast.error('Transaction was declined by cardholder bank.');
      }
    } catch (err) {
      setPaymentState('failed');
      toast.error(err.response?.data?.message || 'Payment verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto my-12 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-808 shadow-xl text-center space-y-6">
      
      {paymentState === 'pending' && (
        <div className="space-y-6">
          <div className="h-16 w-16 rounded-full bg-purple-100 dark:bg-purple-950/20 text-purple-650 flex items-center justify-center mx-auto animate-pulse">
            <CreditCard className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Secure Payment Gateway</h2>
            <p className="text-slate-500 text-sm">
              You are simulating a checkout transaction via <span className="font-bold text-slate-850 dark:text-slate-150">{gateway}</span>.
            </p>
            <div className="p-3 bg-slate-50 dark:bg-slate-950/30 rounded-lg text-xxs font-medium text-slate-400 max-w-sm mx-auto space-y-1">
              <p>Order ID: {orderId}</p>
              <p>Txn Ref: {transactionId}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto pt-4">
            <button
              onClick={() => handleSimulatePayment('failure')}
              disabled={loading}
              className="w-full sm:w-1/2 py-2.5 border border-red-250 text-red-500 text-sm font-semibold rounded-lg hover:bg-red-50/10 transition-colors disabled:opacity-40"
            >
              Simulate Failure
            </button>
            <button
              onClick={() => handleSimulatePayment('success')}
              disabled={loading}
              className="w-full sm:w-1/2 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white text-sm font-semibold rounded-lg shadow transition-colors"
            >
              Authorize Demo Payment
            </button>
          </div>
        </div>
      )}

      {paymentState === 'success' && (
        <div className="space-y-6 text-center">
          <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto animate-bounce" />
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold">Order Confirmed!</h2>
            <p className="text-slate-500 text-sm">
              Thank you for your purchase. Your order #{orderId} is being processed.
            </p>
          </div>

          {orderDetails && (
            <div className="p-5 bg-slate-50 dark:bg-slate-950/20 rounded-xl border border-slate-100 dark:border-slate-850 text-left text-xs max-w-md mx-auto space-y-3">
              <span className="font-bold text-sm block border-b border-slate-100 dark:border-slate-850 pb-2">Receipt Details</span>
              <div className="space-y-1.5 text-slate-650 dark:text-slate-350">
                <p><span className="font-semibold">Deliver to:</span> {orderDetails.shippingAddress.name}</p>
                <p><span className="font-semibold">Address:</span> {orderDetails.shippingAddress.street}, {orderDetails.shippingAddress.city}</p>
                <p><span className="font-semibold">Payment:</span> {orderDetails.paymentMethod} &bull; {orderDetails.paymentStatus}</p>
                <p className="font-bold text-slate-850 dark:text-slate-150 pt-1 border-t border-slate-100 dark:border-slate-850 mt-2 flex justify-between">
                  <span>Grand Total Paid:</span>
                  <span>INR {orderDetails.totalAmount}</span>
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-4 justify-center pt-4">
            <button
              onClick={() => toast.success('Invoice download initialized (PDF mock).')}
              className="flex items-center gap-1 text-xs text-purple-600 font-semibold hover:underline"
            >
              <FileText className="h-4 w-4" /> Download Invoice
            </button>
            <Link
              to="/"
              className="flex items-center gap-0.5 px-6 py-2 bg-slate-900 text-white dark:bg-slate-800 text-xs font-semibold rounded-lg hover:brightness-110"
            >
              Back to Shopping <ChevronRight className="h-4.5 w-4.5" />
            </Link>
          </div>
        </div>
      )}

      {paymentState === 'failed' && (
        <div className="space-y-6">
          <XCircle className="h-16 w-16 text-red-500 mx-auto" />
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Transaction Failed</h2>
            <p className="text-slate-500 text-sm">
              We couldn't capture the payment details. Please check your bank status and retry.
            </p>
          </div>

          <div className="pt-4 flex gap-3 justify-center">
            <Link
              to="/cart"
              className="px-6 py-2.5 border text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50"
            >
              Back to Cart
            </Link>
            <button
              onClick={() => setPaymentState('pending')}
              className="px-6 py-2.5 bg-purple-650 text-white text-sm font-semibold rounded-lg shadow"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
