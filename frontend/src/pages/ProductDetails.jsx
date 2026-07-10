import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addCartItem } from '../redux/slices/cartSlice';
import API from '../utils/api';
import { Star, ShoppingCart, Truck, ShieldAlert, Plus, Minus, Send, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProductDetails() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [qty, setQty] = useState(1);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchProductAndReviews = async () => {
    setLoading(true);
    try {
      // 1) Fetch product details
      const prodRes = await API.get(`/products/slug/${slug}`);
      const prod = prodRes.data.data.product;
      setProduct(prod);
      setActiveImage(prod.images[0] || 'https://via.placeholder.com/600');

      // 2) Fetch reviews
      const revRes = await API.get(`/products/${prod._id}/reviews`);
      setReviews(revRes.data.data.reviews);
    } catch (err) {
      toast.error('Failed to load product details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductAndReviews();
  }, [slug]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to add items to your cart.');
      navigate('/login');
      return;
    }
    
    if (user?.role !== 'customer') {
      toast.error('Only customers can purchase products.');
      return;
    }

    try {
      await dispatch(addCartItem({ productId: product._id, quantity: qty })).unwrap();
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err || 'Failed to add item.');
    }
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please log in to leave feedback.');
      return;
    }

    setSubmittingReview(true);
    try {
      await API.post('/reviews', {
        productId: product._id,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });

      toast.success('Review submitted successfully.');
      setReviewTitle('');
      setReviewComment('');
      // Reload product and reviews to update stats
      fetchProductAndReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await API.delete(`/reviews/${reviewId}`);
      toast.success('Review deleted.');
      fetchProductAndReviews();
    } catch (err) {
      toast.error('Failed to delete review.');
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-8 py-8 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-slate-200 dark:bg-slate-800 aspect-square rounded-2xl"></div>
          <div className="space-y-4">
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
            <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-16 space-y-3">
        <span className="text-5xl">🛑</span>
        <h2 className="text-2xl font-bold">Product Not Found</h2>
        <p className="text-slate-500">The product you are looking for has been removed or is no longer listed.</p>
        <Link to="/" className="px-4 py-2 bg-purple-650 text-white rounded-lg inline-block">Back to Store</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 py-4">
      
      {/* Product Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Side: Images */}
        <div className="space-y-4">
          <div className="aspect-square rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
            <img src={activeImage} alt={product.name} className="w-full h-full object-cover" />
          </div>
          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`h-16 w-16 rounded-lg overflow-hidden border-2 bg-white dark:bg-slate-900 ${activeImage === img ? 'border-purple-600' : 'border-transparent'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: details */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
              <span>{product.category?.name} &bull; {product.brand?.name}</span>
              <span className="flex items-center gap-0.5">
                <Star className="h-4.5 w-4.5 fill-amber-400 text-amber-400" />
                {product.ratings} ({product.numReviews} Reviews)
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">{product.name}</h1>
            <p className="text-xs text-slate-500">Sold by: <span className="font-semibold text-purple-650">{product.seller?.storeName || 'Merchant'}</span></p>
          </div>

          <div className="flex items-baseline gap-2">
            {product.discountPrice > 0 ? (
              <>
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white">INR {product.discountPrice}</span>
                <span className="text-sm text-slate-400 line-through">INR {product.price}</span>
              </>
            ) : (
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white">INR {product.price}</span>
            )}
          </div>

          <p className="text-sm text-slate-650 dark:text-slate-300 leading-relaxed">{product.description}</p>

          {/* Specifications */}
          {product.specifications.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Product Specifications</h3>
              <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl text-xs border border-slate-100 dark:border-slate-800">
                {product.specifications.map((spec) => (
                  <div key={spec.key} className="flex gap-2">
                    <span className="font-semibold text-slate-500 w-1/3">{spec.key}:</span>
                    <span className="text-slate-800 dark:text-slate-200">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-850">
            {product.countInStock > 0 ? (
              <div className="flex items-center gap-4">
                
                {/* Qty Selector */}
                <div className="flex items-center border border-slate-200 rounded-lg">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2.5 hover:bg-slate-50 dark:hover:bg-slate-850"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 font-semibold text-sm">{qty}</span>
                  <button
                    onClick={() => setQty((q) => Math.min(product.countInStock, q + 1))}
                    className="p-2.5 hover:bg-slate-50 dark:hover:bg-slate-850"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  className="flex-grow flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-105 text-white font-semibold text-sm rounded-lg shadow-lg shadow-purple-600/10 transition-all"
                >
                  <ShoppingCart className="h-4.5 w-4.5" />
                  Add to Cart
                </button>

              </div>
            ) : (
              <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/20 text-red-500 text-xs font-semibold rounded-lg">
                <ShieldAlert className="h-4 w-4" />
                This product is currently out of stock.
              </div>
            )}

            <div className="flex gap-6 text-xxs text-slate-500 font-medium pt-2">
              <span className="flex items-center gap-1"><Truck className="h-4 w-4" /> Free Shipping over INR 1000</span>
              <span className="flex items-center gap-1">&bull; 7 Days Return Support</span>
            </div>
          </div>

        </div>

      </div>

      {/* Reviews Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-slate-100 dark:border-slate-850">
        
        {/* Review form */}
        <div className="space-y-4">
          <h3 className="font-bold text-lg">Leave a Review</h3>
          {isAuthenticated && user?.role === 'customer' ? (
            <form onSubmit={handleAddReview} className="space-y-3 bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-850">
              
              {/* Rating */}
              <div className="space-y-1">
                <label className="text-xxs font-semibold text-slate-500 uppercase tracking-wider">Rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-0.5"
                    >
                      <Star className={`h-6 w-6 ${reviewRating >= star ? 'fill-amber-400 text-amber-400' : 'text-slate-350 dark:text-slate-600'}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div className="space-y-1">
                <label className="text-xxs font-semibold text-slate-500 uppercase tracking-wider">Review Title</label>
                <input
                  type="text"
                  placeholder="e.g. Excellent build quality"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  className="w-full bg-white border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Comment */}
              <div className="space-y-1">
                <label className="text-xxs font-semibold text-slate-500 uppercase tracking-wider">Comments</label>
                <textarea
                  rows="3"
                  placeholder="Share details of your experience with this item..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full bg-white border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submittingReview}
                className="flex items-center justify-center gap-1.5 w-full py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-55 text-white font-semibold text-xs rounded-lg shadow"
              >
                <Send className="h-3.5 w-3.5" /> Submit Review
              </button>

            </form>
          ) : (
            <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-xl text-center text-xs">
              Please <Link to="/login" className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">sign in as a customer</Link> to write a review.
            </div>
          )}
        </div>

        {/* Reviews List */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="font-bold text-lg">Customer Reviews ({reviews.length})</h3>
          {reviews.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">No reviews yet for this product. Be the first to review!</div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev._id} className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-xs">
                        {rev.customer?.name ? rev.customer.name[0].toUpperCase() : 'U'}
                      </div>
                      <div>
                        <span className="text-xs font-bold block">{rev.customer?.name || 'Deleted User'}</span>
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`h-3 w-3 ${rev.rating > i ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                          ))}
                        </div>
                      </div>
                    </div>
                    {/* Delete button (If review is owned by user) */}
                    {isAuthenticated && user?.role === 'customer' && rev.customer?._id === user.id && (
                      <button
                        onClick={() => handleDeleteReview(rev._id)}
                        className="text-red-500 hover:text-red-650 p-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                        title="Delete Review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {rev.title && <h4 className="text-xs font-bold text-slate-800 dark:text-slate-150">{rev.title}</h4>}
                  <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
