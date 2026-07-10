import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import { LayoutDashboard, ShoppingCart, Package, Settings, RotateCcw, Plus, Trash2, ArrowUpRight, BarChart, Check, Edit3 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SellerDashboard() {
  const [activeTab, setActiveTab] = useState('analytics'); // analytics, products, orders, returns
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);

  // Forms state
  const [showAddForm, setShowAddForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  
  // Product form details
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState(0);
  const [prodDiscount, setProdDiscount] = useState(0);
  const [prodStock, setProdStock] = useState(1);
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodSpecs, setProdSpecs] = useState([{ key: 'Warranty', value: '1 Year' }]);

  // Options fetched from DB or mock fallbacks
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      // 1) Dashboard Analytics
      const analRes = await API.get('/sellers/analytics');
      setAnalytics(analRes.data.data.analytics);

      // 2) Products
      const prodRes = await API.get('/sellers/products');
      setProducts(prodRes.data.data.products);

      // 3) Orders
      const orderRes = await API.get('/sellers/orders');
      setOrders(orderRes.data.data.orders);

      // 4) Returns
      const retRes = await API.get('/sellers/returns');
      setReturns(retRes.data.data.returns);

      // Mock options for Category/Brand selections
      setCategories([
        { _id: '661000000000000000000001', name: 'Electronics' },
        { _id: '661000000000000000000002', name: 'Clothing' },
        { _id: '661000000000000000000003', name: 'Home Appliances' },
      ]);
      setBrands([
        { _id: '662000000000000000000001', name: 'Sony' },
        { _id: '662000000000000000000002', name: 'Adidas' },
        { _id: '662000000000000000000003', name: 'Samsung' },
      ]);
    } catch (err) {
      toast.error('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    if (!prodName || !prodPrice || !prodDesc || !prodImage) {
      toast.error('Please fill in all required fields.');
      return;
    }

    const payload = {
      name: prodName,
      description: prodDesc,
      price: Number(prodPrice),
      discountPrice: Number(prodDiscount),
      countInStock: Number(prodStock),
      images: [prodImage],
      category: prodCategory || '661000000000000000000001', // Fallback ids
      brand: prodBrand || '662000000000000000000001',
      specifications: prodSpecs,
      status: 'active', // publish directly
    };

    try {
      if (editProduct) {
        await API.patch(`/sellers/products/${editProduct._id}`, payload);
        toast.success('Product updated.');
      } else {
        await API.post('/sellers/products', payload);
        toast.success('Product created.');
      }
      resetForm();
      loadAllData();
    } catch (err) {
      toast.error('Action failed.');
    }
  };

  const handleEditClick = (p) => {
    setEditProduct(p);
    setProdName(p.name);
    setProdPrice(p.price);
    setProdDiscount(p.discountPrice);
    setProdStock(p.countInStock);
    setProdDesc(p.description);
    setProdImage(p.images[0] || '');
    setProdCategory(p.category?._id || '');
    setProdBrand(p.brand?._id || '');
    setProdSpecs(p.specifications || []);
    setShowAddForm(true);
  };

  const resetForm = () => {
    setShowAddForm(false);
    setEditProduct(null);
    setProdName('');
    setProdPrice(0);
    setProdDiscount(0);
    setProdStock(1);
    setProdDesc('');
    setProdImage('');
    setProdCategory('');
    setProdBrand('');
    setProdSpecs([{ key: 'Warranty', value: '1 Year' }]);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await API.delete(`/sellers/products/${id}`);
      toast.success('Product deleted.');
      loadAllData();
    } catch (err) {
      toast.error('Failed to delete product.');
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      await API.patch(`/sellers/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Order status changed to ${newStatus}.`);
      loadAllData();
    } catch (err) {
      toast.error('Failed to update status.');
    }
  };

  const handleReturnAction = async (returnId, action) => {
    try {
      await API.patch(`/sellers/returns/${returnId}/handle`, { action });
      toast.success(`Return request ${action}ed.`);
      loadAllData();
    } catch (err) {
      toast.error('Action failed.');
    }
  };

  if (loading && !analytics) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 min-h-screen">
      
      {/* Sidebar navigation */}
      <div className="space-y-4 md:col-span-1">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
          <div className="text-center pb-4 border-b border-slate-50 dark:border-slate-850">
            <span className="text-2xl">🏬</span>
            <h2 className="font-extrabold text-lg mt-2">Merchant Center</h2>
            <p className="text-xs text-slate-500">Manage products, orders, and sales</p>
          </div>

          <div className="flex flex-col gap-1">
            {[
              { id: 'analytics', label: 'Analytics', icon: LayoutDashboard },
              { id: 'products', label: 'Products Catalog', icon: Package },
              { id: 'orders', label: 'Order Lists', icon: ShoppingCart },
              { id: 'returns', label: 'Returns', icon: RotateCcw },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); resetForm(); }}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${activeTab === tab.id ? 'bg-purple-600 text-white shadow' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500'}`}
                >
                  <Icon className="h-4.5 w-4.5" /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="md:col-span-3 space-y-6">
        
        {/* Tab 1: Analytics */}
        {activeTab === 'analytics' && analytics && (
          <div className="space-y-6">
            
            {/* Stat Counters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                { label: 'Total Revenue', value: `INR ${analytics.revenue}`, icon: BarChart, color: 'text-purple-600' },
                { label: 'Units Sold', value: analytics.unitsSold, icon: ArrowUpRight, color: 'text-emerald-500' },
                { label: 'Products Listed', value: analytics.totalProducts, icon: Package, color: 'text-indigo-500' },
              ].map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-xs text-slate-500">{stat.label}</span>
                      <span className="text-2xl font-extrabold block">{stat.value}</span>
                    </div>
                    <div className={`p-3 bg-slate-50 dark:bg-slate-950/20 rounded-xl ${stat.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Top Products */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="font-bold text-lg">Top Selling Products</h3>
              {analytics.topProducts?.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">No items sold yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 font-semibold uppercase">
                        <th className="pb-3">Product Name</th>
                        <th className="pb-3">Price</th>
                        <th className="pb-3 text-center">Units Sold</th>
                        <th className="pb-3 text-right">Revenue Generated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.topProducts?.map((p) => (
                        <tr key={p._id} className="border-b border-slate-50 dark:border-slate-850">
                          <td className="py-3 font-bold">{p.name}</td>
                          <td className="py-3">INR {p.price}</td>
                          <td className="py-3 text-center font-semibold">{p.soldCount}</td>
                          <td className="py-3 text-right font-extrabold">INR {p.revenue}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Tab 2: Products CRUD */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">Products Listings</h3>
              {!showAddForm && (
                <button
                  onClick={() => setShowAddForm(true)}
                  className="flex items-center gap-1 bg-purple-650 text-white text-xs font-semibold px-4 py-2 rounded-lg"
                >
                  <Plus className="h-4 w-4" /> Add Product
                </button>
              )}
            </div>

            {/* Add / Edit Form */}
            {showAddForm && (
              <form onSubmit={handleProductSubmit} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 grid grid-cols-2 gap-4">
                <span className="font-bold text-base col-span-2">{editProduct ? 'Edit Product' : 'Add New Product'}</span>
                
                {/* Name */}
                <div className="col-span-2 sm:col-span-1 space-y-1">
                  <label className="text-xxs font-semibold uppercase tracking-wider text-slate-500">Product Name</label>
                  <input
                    type="text"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="Premium Wireless Headphones"
                    className="w-full bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>

                {/* Price */}
                <div className="space-y-1">
                  <label className="text-xxs font-semibold uppercase tracking-wider text-slate-500">Price (INR)</label>
                  <input
                    type="number"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>

                {/* Discount */}
                <div className="space-y-1">
                  <label className="text-xxs font-semibold uppercase tracking-wider text-slate-500">Discount Price (INR)</label>
                  <input
                    type="number"
                    value={prodDiscount}
                    onChange={(e) => setProdDiscount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                  />
                </div>

                {/* Stock */}
                <div className="space-y-1">
                  <label className="text-xxs font-semibold uppercase tracking-wider text-slate-500">Stock Qty</label>
                  <input
                    type="number"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>

                {/* Image URL */}
                <div className="col-span-2 space-y-1">
                  <label className="text-xxs font-semibold uppercase tracking-wider text-slate-500">Product Image URL</label>
                  <input
                    type="text"
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>

                {/* Description */}
                <div className="col-span-2 space-y-1">
                  <label className="text-xxs font-semibold uppercase tracking-wider text-slate-500">Description</label>
                  <textarea
                    rows="3"
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Detailed description of features, materials, components..."
                    className="w-full bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>

                {/* Buttons */}
                <div className="col-span-2 flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-semibold px-4 py-2 border rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="text-xs font-semibold px-4 py-2 bg-purple-600 text-white rounded-lg"
                  >
                    Save Product
                  </button>
                </div>

              </form>
            )}

            {/* Listings Grid */}
            {!showAddForm && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {products.length === 0 ? (
                  <div className="sm:col-span-3 text-center py-12 text-sm text-slate-500">No products listed. Add your first item!</div>
                ) : (
                  products.map((p) => (
                    <div
                      key={p._id}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-808 overflow-hidden shadow-sm flex flex-col justify-between"
                    >
                      <div className="aspect-video overflow-hidden bg-slate-50 dark:bg-slate-950">
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-4 space-y-2">
                        <h4 className="font-bold text-sm line-clamp-1">{p.name}</h4>
                        <div className="flex justify-between items-baseline text-xs">
                          <span className="font-bold">INR {p.price}</span>
                          <span className="text-slate-400 font-medium">Stock: {p.countInStock}</span>
                        </div>
                      </div>
                      <div className="flex border-t border-slate-50 dark:border-slate-850 p-2 gap-2 bg-slate-50/20">
                        <button
                          onClick={() => handleEditClick(p)}
                          className="flex items-center justify-center gap-1 w-1/2 py-1.5 border rounded-lg hover:bg-slate-50 text-xs font-semibold"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p._id)}
                          className="flex items-center justify-center gap-1 w-1/2 py-1.5 border border-red-250 text-red-500 rounded-lg hover:bg-red-50/10 text-xs font-semibold"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

          </div>
        )}

        {/* Tab 3: Orders List */}
        {activeTab === 'orders' && (
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-lg">Sales Orders</h3>
            
            {orders.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">No orders received yet.</div>
            ) : (
              <div className="space-y-4">
                {orders.map((o) => (
                  <div key={o._id} className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-xl space-y-3">
                    
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center text-xs gap-2">
                      <div>
                        <span className="font-bold block">Order #{o._id}</span>
                        <span className="text-slate-400">Customer: {o.customer?.name} &bull; {o.customer?.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400">Status:</span>
                        <select
                          value={o.orderStatus}
                          onChange={(e) => handleOrderStatusChange(o._id, e.target.value)}
                          className="bg-white dark:bg-slate-800 border-none font-bold text-xs px-2 py-1 rounded shadow-sm focus:outline-none"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-850 pt-2 space-y-1">
                      {o.items.map((item, i) => (
                        <div key={i} className="flex justify-between text-xs text-slate-650 dark:text-slate-350">
                          <span>{item.quantity} x {item.name}</span>
                          <span className="font-bold">INR {item.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Returns */}
        {activeTab === 'returns' && (
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-lg">Return Requests</h3>
            
            {returns.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">No return requests found.</div>
            ) : (
              <div className="space-y-4">
                {returns.map((ret) => (
                  <div key={ret._id} className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-xl flex items-center justify-between text-xs">
                    <div className="space-y-1">
                      <span className="font-bold block">Return ID: #{ret._id}</span>
                      <p className="text-slate-400">Order Ref: {ret.order?._id}</p>
                      <p><span className="font-semibold">Reason:</span> "{ret.items[0]?.reason}"</p>
                      <p><span className="font-semibold">Status:</span> <span className={`font-bold ${ret.status === 'Approved' ? 'text-emerald-500' : ret.status === 'Rejected' ? 'text-red-500' : 'text-slate-400'}`}>{ret.status}</span></p>
                    </div>

                    {ret.status === 'Pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReturnAction(ret._id, 'reject')}
                          className="px-3 py-1.5 border border-red-200 text-red-500 rounded font-semibold"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleReturnAction(ret._id, 'approve')}
                          className="px-3 py-1.5 bg-emerald-500 text-white rounded font-semibold shadow-sm"
                        >
                          Approve Return
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
