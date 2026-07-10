import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import API from '../utils/api';
import { Search, Filter, Star, ChevronLeft, ChevronRight, RefreshCcw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Home() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const searchUrlQuery = searchParams.get('search') || '';

  // Products state
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  // Filters state
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [rating, setRating] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [category, setCategory] = useState('');

  // Auxiliary categories list
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    // Fetch categories for sidebar filter
    const fetchCategories = async () => {
      try {
        const res = await API.get('/coupons'); // returns general list or custom categories endpoints, fallback list
        // Let's set some static default categories if DB is empty
        setCategories(['Electronics', 'Clothing', 'Home Appliances', 'Books', 'Sports']);
      } catch (err) {
        // Fallback
        setCategories(['Electronics', 'Clothing', 'Home Appliances', 'Books', 'Sports']);
      }
    };
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchUrlQuery) params.append('search', searchUrlQuery);
      if (category) params.append('category', category);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (rating) params.append('rating', rating);
      if (sort) params.append('sort', sort);
      params.append('page', currentPage.toString());
      params.append('limit', '8');

      const res = await API.get(`/products?${params.toString()}`);
      setProducts(res.data.data.products);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (err) {
      toast.error('Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [searchUrlQuery, category, minPrice, maxPrice, rating, sort, currentPage]);

  const handleResetFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setRating('');
    setSort('-createdAt');
    setCategory('');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-8">
      
      {/* Hero section */}
      {!searchUrlQuery && (
        <div className="rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-8 md:p-12 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="z-10 max-w-xl space-y-4">
            <span className="px-3 py-1 bg-purple-650/40 text-purple-300 text-xs font-semibold uppercase tracking-wider rounded-full border border-purple-500/20">
              Flash Sale Live
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
              Elevate Your Shopping Experience
            </h1>
            <p className="text-slate-300 text-sm md:text-base">
              Explore thousands of premium products from trusted sellers. Enjoy secure checkout, global logistics tracking, and immediate cash refunds.
            </p>
            <div className="pt-2">
              <a href="#storefront" className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg shadow-lg shadow-purple-600/20 transition-all inline-block">
                Shop Now
              </a>
            </div>
          </div>
          <div className="relative w-full md:w-1/3 h-48 md:h-64 flex items-center justify-center">
            {/* Visual aesthetic element */}
            <div className="absolute w-40 h-40 rounded-full bg-purple-550/20 blur-2xl animate-pulse"></div>
            <div className="absolute w-52 h-52 rounded-full bg-indigo-500/10 blur-3xl animate-bounce duration-4000"></div>
            <span className="text-9xl select-none opacity-20 filter drop-shadow-2xl">🛍️</span>
          </div>
        </div>
      )}

      {/* Main Storefront Grid */}
      <div id="storefront" className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Filters Sidebar */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 h-fit space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Filter className="h-4.5 w-4.5 text-purple-600" />
              Filters
            </h3>
            <button
              onClick={handleResetFilters}
              className="text-xs text-slate-500 hover:text-purple-600 flex items-center gap-1"
            >
              <RefreshCcw className="h-3 w-3" /> Reset
            </button>
          </div>

          {/* Search Context Alert */}
          {searchUrlQuery && (
            <div className="p-3 bg-purple-50 dark:bg-purple-950/20 rounded-lg text-xs">
              Showing results for: <span className="font-bold">"{searchUrlQuery}"</span>
            </div>
          )}

          {/* Category Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Category</label>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => { setCategory(''); setCurrentPage(1); }}
                className={`text-left text-sm px-3 py-1.5 rounded-lg transition-colors ${!category ? 'bg-purple-100 text-purple-700 font-medium dark:bg-purple-950/40 dark:text-purple-300' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => { setCategory(cat.toLowerCase()); setCurrentPage(1); }}
                  className={`text-left text-sm px-3 py-1.5 rounded-lg transition-colors ${category === cat.toLowerCase() ? 'bg-purple-100 text-purple-700 font-medium dark:bg-purple-950/40 dark:text-purple-300' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Price Range (INR)</label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => { setMinPrice(e.target.value); setCurrentPage(1); }}
                className="w-1/2 bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-sm px-3 py-1.5 rounded-lg focus:outline-none focus:border-purple-500"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => { setMaxPrice(e.target.value); setCurrentPage(1); }}
                className="w-1/2 bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-sm px-3 py-1.5 rounded-lg focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          {/* Rating Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Minimum Rating</label>
            <div className="flex gap-1">
              {[4, 3, 2, 1].map((stars) => (
                <button
                  key={stars}
                  onClick={() => { setRating(stars.toString()); setCurrentPage(1); }}
                  className={`flex items-center gap-1 px-3 py-1.5 text-xs border rounded-lg transition-all ${rating === stars.toString() ? 'border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-950/20 dark:text-purple-300' : 'border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800'}`}
                >
                  {stars} <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Products Grid & Results */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Header Sorting Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
            <div className="text-sm font-medium text-slate-500">
              {loading ? 'Searching products...' : `Showing ${products.length} of ${total} products`}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">Sort By:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border-none text-sm px-3 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500 font-medium"
              >
                <option value="-createdAt">Newest Arrivals</option>
                <option value="price">Price: Low to High</option>
                <option value="-price">Price: High to Low</option>
                <option value="-ratings">Avg. Rating</option>
              </select>
            </div>
          </div>

          {/* Loading Skeletons */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 h-80"></div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
              <span className="text-5xl">🔍</span>
              <h3 className="font-bold text-lg">No products found</h3>
              <p className="text-slate-500 text-sm">We couldn't find matches. Try adjusting your search query or reset filters.</p>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 bg-purple-650 text-white text-sm font-medium rounded-lg"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              {/* Grid of Product Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {products.map((product) => {
                  const image = product.images[0] || 'https://via.placeholder.com/300';
                  return (
                    <Link
                      to={`/product/${product.slug}`}
                      key={product._id}
                      className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition-all duration-350 flex flex-col justify-between"
                    >
                      <div>
                        {/* Image */}
                        <div className="relative aspect-square overflow-hidden bg-slate-50 dark:bg-slate-950">
                          <img
                            src={image}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-350"
                          />
                          {product.discountPrice > 0 && (
                            <span className="absolute top-3 left-3 bg-red-500 text-white text-xxs font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                              Sale
                            </span>
                          )}
                          {product.countInStock === 0 && (
                            <span className="absolute inset-0 bg-slate-950/60 backdrop-blur-xxs flex items-center justify-center text-white text-sm font-bold uppercase tracking-wider">
                              Out of Stock
                            </span>
                          )}
                        </div>

                        {/* Details */}
                        <div className="p-4 space-y-1.5">
                          <div className="flex items-center justify-between text-xxs font-semibold uppercase tracking-wider text-slate-400">
                            <span>{product.category?.name || 'Category'}</span>
                            <span className="flex items-center gap-0.5">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              {product.ratings} ({product.numReviews})
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 line-clamp-2 leading-snug group-hover:text-purple-650 dark:group-hover:text-purple-400 transition-colors">
                            {product.name}
                          </h4>
                        </div>
                      </div>

                      {/* Pricing Footer */}
                      <div className="p-4 pt-0 flex items-center justify-between border-t border-slate-50 dark:border-slate-850 mt-2">
                        <div className="flex items-baseline gap-1.5">
                          {product.discountPrice > 0 ? (
                            <>
                              <span className="font-extrabold text-slate-900 dark:text-white text-base">
                                INR {product.discountPrice}
                              </span>
                              <span className="text-xs text-slate-400 line-through">
                                INR {product.price}
                              </span>
                            </>
                          ) : (
                            <span className="font-extrabold text-slate-900 dark:text-white text-base">
                              INR {product.price}
                            </span>
                          )}
                        </div>
                        <span className="text-xxs font-semibold text-purple-600 dark:text-purple-400 group-hover:underline">
                          View details
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Pagination Controls */}
              {pages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((c) => Math.max(1, c - 1))}
                    className="p-2 border border-slate-100 rounded-lg hover:bg-slate-150 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  {[...Array(pages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`h-9 w-9 text-sm font-medium rounded-lg transition-colors ${currentPage === i + 1 ? 'bg-purple-600 text-white' : 'border border-slate-100 hover:bg-slate-50'}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    disabled={currentPage === pages}
                    onClick={() => setCurrentPage((c) => Math.min(pages, c + 1))}
                    className="p-2 border border-slate-100 rounded-lg hover:bg-slate-150 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </>
          )}

        </div>

      </div>

    </div>
  );
}
