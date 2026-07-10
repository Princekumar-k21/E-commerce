import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchCart, updateCartItemQty, removeCartItem } from '../redux/slices/cartSlice';
import { ShoppingBag, Trash2, Plus, Minus, Tag, CreditCard, ChevronRight } from 'lucide-react';
import API from '../utils/api';
import toast from 'react-hot-toast';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, loading } = useSelector((state) => state.cart);

  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponApplied, setCouponApplied] = useState(null); // { code, discountAmount }

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const handleQtyChange = async (productId, quantity, countInStock) => {
    if (quantity < 1) return;
    if (quantity > countInStock) {
      toast.error(`Only ${countInStock} items left in stock.`);
      return;
    }

    try {
      await dispatch(updateCartItemQty({ productId, quantity })).unwrap();
    } catch (err) {
      toast.error('Failed to update quantity.');
    }
  };

  const handleRemove = async (productId) => {
    try {
      await dispatch(removeCartItem(productId)).unwrap();
      toast.success('Product removed from cart.');
      // Re-validate coupon if applied
      if (couponApplied) {
        setCouponApplied(null);
        setCouponCode('');
      }
    } catch (err) {
      toast.error('Failed to remove item.');
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setCouponLoading(true);
    try {
      const res = await API.post('/coupons/validate', {
        code: couponCode.trim(),
        cartValue: subtotal,
      });

      setCouponApplied({
        code: res.data.data.details.code,
        discountAmount: res.data.data.details.discountAmount,
      });
      toast.success('Coupon applied successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon code.');
      setCouponApplied(null);
    } finally {
      setCouponLoading(false);
    }
  };

  // Calculations
  const subtotal = cart?.items?.reduce((acc, item) => {
    const price = item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price;
    return acc + price * item.quantity;
  }, 0) || 0;

  const discount = couponApplied ? couponApplied.discountAmount : 0;
  const shippingCharge = subtotal > 1000 || subtotal === 0 ? 0 : 100;
  const grandTotal = subtotal + shippingCharge - discount;

  const handleCheckout = () => {
    // Navigate passing coupon information
    navigate('/checkout', {
      state: {
        couponCode: couponApplied?.code || '',
        discount,
        shippingCharge,
        subtotal,
        totalAmount: grandTotal,
      },
    });
  };

  if (loading && !cart) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-md mx-auto my-16 text-center space-y-4">
        <ShoppingBag className="h-20 w-20 text-slate-350 dark:text-slate-700 mx-auto" />
        <h2 className="text-2xl font-extrabold">Your Cart is Empty</h2>
        <p className="text-slate-500 text-sm">Add products to your cart to checkout. Check out the latest arrivals on our homepage.</p>
        <div className="pt-2">
          <Link
            to="/"
            className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-semibold rounded-lg shadow-md"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-4">
      <h1 className="text-3xl font-extrabold tracking-tight">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => {
            const product = item.product;
            const price = product.discountPrice > 0 ? product.discountPrice : product.price;

            return (
              <div
                key={item._id}
                className="flex items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-850 shadow-sm"
              >
                {/* Product Image */}
                <div className="h-20 w-20 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950 flex-shrink-0">
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                </div>

                {/* Info & Title */}
                <div className="flex-grow min-w-0">
                  <Link to={`/product/${product.slug}`} className="font-bold text-sm text-slate-800 dark:text-slate-100 hover:text-purple-600 transition-colors line-clamp-1">
                    {product.name}
                  </Link>
                  <p className="text-xxs text-slate-400 uppercase tracking-wider font-semibold">{product.brand?.name || 'Brand'}</p>
                  
                  {/* Price */}
                  <span className="text-xs font-bold block mt-1">INR {price}</span>
                </div>

                {/* Qty Adjustment */}
                <div className="flex items-center border border-slate-100 dark:border-slate-850 rounded-lg bg-slate-50 dark:bg-slate-950/20">
                  <button
                    onClick={() => handleQtyChange(product._id, item.quantity - 1, product.countInStock)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-l-lg"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="px-3 font-semibold text-xs">{item.quantity}</span>
                  <button
                    onClick={() => handleQtyChange(product._id, item.quantity + 1, product.countInStock)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-r-lg"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                {/* Remove item */}
                <button
                  onClick={() => handleRemove(product._id)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-full transition-colors"
                  title="Remove from Cart"
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </button>

              </div>
            );
          })}
        </div>

        {/* Totals Summary */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 h-fit space-y-6">
          <h3 className="font-bold text-lg">Order Summary</h3>

          {/* Coupon input */}
          <form onSubmit={handleApplyCoupon} className="flex gap-2">
            <div className="relative flex-grow">
              <input
                type="text"
                placeholder="Promo Code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                disabled={!!couponApplied}
                className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs rounded-lg uppercase focus:outline-none focus:border-purple-500"
              />
              <Tag className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            </div>
            <button
              type="submit"
              disabled={couponLoading || !!couponApplied}
              className="bg-slate-900 text-white dark:bg-slate-800 text-xs font-semibold px-4 py-2 rounded-lg hover:brightness-110 disabled:opacity-40"
            >
              Apply
            </button>
          </form>

          {couponApplied && (
            <div className="flex items-center justify-between text-xs p-2.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-lg">
              <span>Applied: <span className="font-bold uppercase">"{couponApplied.code}"</span></span>
              <button
                type="button"
                onClick={() => { setCouponApplied(null); setCouponCode(''); }}
                className="font-bold text-red-500 hover:underline"
              >
                Remove
              </button>
            </div>
          )}

          {/* Costs list */}
          <div className="space-y-3 text-sm border-t border-slate-50 dark:border-slate-850 pt-4">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal:</span>
              <span className="font-semibold">INR {subtotal}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Coupon Discount:</span>
                <span>- INR {discount}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">Shipping:</span>
              <span className="font-semibold">{shippingCharge > 0 ? `INR ${shippingCharge}` : 'Free'}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold border-t border-slate-100 dark:border-slate-805 pt-3">
              <span>Grand Total:</span>
              <span>INR {grandTotal}</span>
            </div>
          </div>

          {/* Checkout Button */}
          <button
            onClick={handleCheckout}
            className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-105 text-white font-semibold text-sm rounded-lg shadow-lg shadow-purple-600/10 flex items-center justify-center gap-1.5 transition-all"
          >
            <CreditCard className="h-4.5 w-4.5" />
            Proceed to Checkout
            <ChevronRight className="h-4 w-4" />
          </button>

        </div>

      </div>

    </div>
  );
}
