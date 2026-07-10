import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import API from '../utils/api';
import { MapPin, Plus, CreditCard, ChevronRight, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { state } = useLocation();

  // If state is not present, redirect to Cart
  useEffect(() => {
    if (!state) {
      navigate('/cart');
    }
  }, [state, navigate]);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('COD'); // COD, Stripe, Razorpay
  const [loading, setLoading] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const fetchAddresses = async () => {
    try {
      const res = await API.get('/addresses');
      const list = res.data.data.addresses;
      setAddresses(list);
      // Select default address if present
      const defaultAddr = list.find((addr) => addr.isDefault);
      if (defaultAddr) {
        setSelectedAddress(defaultAddr);
      } else if (list.length > 0) {
        setSelectedAddress(list[0]);
      }
    } catch (err) {
      toast.error('Failed to load address list.');
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleAddAddress = async (data) => {
    try {
      const res = await API.post('/addresses', data);
      toast.success('Address added.');
      reset();
      setShowAddressForm(false);
      fetchAddresses();
    } catch (err) {
      toast.error('Failed to add address.');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select a shipping address.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        shippingAddress: {
          name: selectedAddress.name,
          street: selectedAddress.street,
          city: selectedAddress.city,
          state: selectedAddress.state,
          postalCode: selectedAddress.postalCode,
          country: selectedAddress.country,
          phoneNumber: selectedAddress.phoneNumber,
        },
        paymentMethod,
        couponCode: state?.couponCode || '',
      };

      const res = await API.post('/orders/place', payload);

      if (paymentMethod === 'COD') {
        toast.success('Order placed successfully via COD!');
        navigate(`/payment/verify?orderId=${res.data.data.order._id}&gateway=COD&status=success`);
      } else {
        toast.success('Initiating checkout transaction...');
        // Redirect to our payment simulation page
        const checkoutUrl = res.data.data.checkoutUrl;
        navigate(checkoutUrl);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-4 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Delivery Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Address selection */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <MapPin className="h-5 w-5 text-purple-600" />
                Shipping Address
              </h3>
              <button
                onClick={() => setShowAddressForm(!showAddressForm)}
                className="text-xs text-purple-600 font-semibold hover:underline flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" /> Add New
              </button>
            </div>

            {/* Address cards list */}
            {!showAddressForm && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.length === 0 ? (
                  <div className="sm:col-span-2 text-center py-6 text-sm text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                    No shipping addresses found. Please add a new one.
                  </div>
                ) : (
                  addresses.map((addr) => (
                    <button
                      key={addr._id}
                      onClick={() => setSelectedAddress(addr)}
                      className={`text-left p-4 rounded-xl border text-xs relative flex flex-col justify-between h-36 ${selectedAddress?._id === addr._id ? 'border-purple-600 bg-purple-50/10 dark:bg-purple-950/10' : 'border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800'}`}
                    >
                      <div className="space-y-1">
                        <span className="font-bold text-slate-800 dark:text-white text-sm">{addr.name}</span>
                        <p className="text-slate-500 dark:text-slate-400 line-clamp-2">{addr.street}, {addr.city}, {addr.state} - {addr.postalCode}</p>
                        <p className="text-slate-400 font-medium">Ph: {addr.phoneNumber}</p>
                      </div>
                      {selectedAddress?._id === addr._id && (
                        <span className="absolute top-3 right-3 h-5 w-5 rounded-full bg-purple-600 text-white flex items-center justify-center">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </button>
                  ))
                )}
              </div>
            )}

            {/* Inline Add Address Form */}
            {showAddressForm && (
              <form onSubmit={handleSubmit(handleAddAddress)} className="space-y-4 border-t border-slate-50 dark:border-slate-850 pt-4 grid grid-cols-2 gap-4">
                
                {/* label */}
                <div className="col-span-2 space-y-1">
                  <label className="text-xxs font-semibold uppercase tracking-wider text-slate-500">Label (e.g. Home, Office)</label>
                  <input
                    type="text"
                    placeholder="Home"
                    {...register('name', { required: true })}
                    className="w-full bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                  />
                </div>

                {/* Street */}
                <div className="col-span-2 space-y-1">
                  <label className="text-xxs font-semibold uppercase tracking-wider text-slate-500">Street Address</label>
                  <input
                    type="text"
                    placeholder="123 Shopping Avenue"
                    {...register('street', { required: true })}
                    className="w-full bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                  />
                </div>

                {/* City */}
                <div className="space-y-1">
                  <label className="text-xxs font-semibold uppercase tracking-wider text-slate-500">City</label>
                  <input
                    type="text"
                    placeholder="Mumbai"
                    {...register('city', { required: true })}
                    className="w-full bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                  />
                </div>

                {/* State */}
                <div className="space-y-1">
                  <label className="text-xxs font-semibold uppercase tracking-wider text-slate-500">State</label>
                  <input
                    type="text"
                    placeholder="Maharashtra"
                    {...register('state', { required: true })}
                    className="w-full bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                  />
                </div>

                {/* ZIP */}
                <div className="space-y-1">
                  <label className="text-xxs font-semibold uppercase tracking-wider text-slate-500">Postal / ZIP Code</label>
                  <input
                    type="text"
                    placeholder="400001"
                    {...register('postalCode', { required: true })}
                    className="w-full bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-1">
                  <label className="text-xxs font-semibold uppercase tracking-wider text-slate-500">Contact Number</label>
                  <input
                    type="text"
                    placeholder="9999988888"
                    {...register('phoneNumber', { required: true })}
                    className="w-full bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                  />
                </div>

                {/* Default */}
                <div className="col-span-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isDefault"
                    {...register('isDefault')}
                    className="rounded text-purple-650 focus:ring-purple-500 h-4 w-4"
                  />
                  <label htmlFor="isDefault" className="text-xs text-slate-500">Set as default shipping address</label>
                </div>

                {/* Buttons */}
                <div className="col-span-2 flex gap-2 pt-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="text-xs font-semibold px-4 py-2 border rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="text-xs font-semibold px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-750"
                  >
                    Save Address
                  </button>
                </div>

              </form>
            )}

          </div>

          {/* Payment Method Selector */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-purple-600" />
              Payment Method
            </h3>
            
            <div className="flex flex-col gap-3">
              {[
                { id: 'COD', label: 'Cash on Delivery (COD)', desc: 'Pay with cash upon package receipt.' },
                { id: 'Stripe', label: 'Stripe Payment Gateway', desc: 'Secure card-based online payments.' },
                { id: 'Razorpay', label: 'Razorpay Instant Payments', desc: 'Pay via cards, UPI, net banking, or wallets.' },
              ].map((gateway) => (
                <button
                  key={gateway.id}
                  onClick={() => setPaymentMethod(gateway.id)}
                  className={`text-left p-4 rounded-xl border flex items-center justify-between ${paymentMethod === gateway.id ? 'border-purple-600 bg-purple-50/10 dark:bg-purple-950/10' : 'border-slate-100 hover:bg-slate-50 dark:border-slate-850 dark:hover:bg-slate-800'}`}
                >
                  <div className="space-y-1">
                    <span className="text-sm font-bold text-slate-800 dark:text-white block">{gateway.label}</span>
                    <span className="text-xs text-slate-400 font-medium">{gateway.desc}</span>
                  </div>
                  <div className={`h-5 w-5 rounded-full border flex items-center justify-center ${paymentMethod === gateway.id ? 'border-purple-600 bg-purple-600 text-white' : 'border-slate-300'}`}>
                    {paymentMethod === gateway.id && <div className="h-2 w-2 rounded-full bg-white"></div>}
                  </div>
                </button>
              ))}
            </div>

          </div>

        </div>

        {/* Totals Sidebar */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 h-fit space-y-6">
          <h3 className="font-bold text-lg">Checkout Details</h3>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Cart Subtotal:</span>
              <span className="font-semibold">INR {state?.subtotal}</span>
            </div>
            {state?.discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount applied:</span>
                <span>- INR {state?.discount}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">Shipping fee:</span>
              <span className="font-semibold">{state?.shippingCharge > 0 ? `INR ${state?.shippingCharge}` : 'Free'}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold border-t border-slate-100 dark:border-slate-805 pt-3">
              <span>Payable Amount:</span>
              <span>INR {state?.totalAmount}</span>
            </div>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-105 disabled:opacity-50 text-white font-semibold text-sm rounded-lg shadow-lg shadow-purple-600/10 flex items-center justify-center gap-1.5 transition-all"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
            ) : (
              <>
                Place Order
                <ChevronRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>

      </div>

    </div>
  );
}
