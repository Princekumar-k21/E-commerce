import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import { LayoutDashboard, Users, UserCheck, ShieldAlert, Plus, Trash2, ArrowUpRight, BarChart, Settings } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('analytics'); // analytics, users, sellers, cms
  const [analytics, setAnalytics] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [sellerApps, setSellerApps] = useState([]);
  const [loading, setLoading] = useState(true);

  // CMS forms state
  const [showCatForm, setShowCatForm] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const [showBrandForm, setShowBrandForm] = useState(false);
  const [brandName, setBrandName] = useState('');
  const [brandDesc, setBrandDesc] = useState('');

  const [showCouponForm, setShowCouponForm] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState('percentage');
  const [couponVal, setCouponVal] = useState(0);
  const [couponMin, setCouponMin] = useState(0);
  const [couponMax, setCouponMax] = useState(0);
  const [couponStart, setCouponStart] = useState('');
  const [couponEnd, setCouponEnd] = useState('');

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [coupons, setCoupons] = useState([]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      // 1) Platform Analytics
      const analRes = await API.get('/admin/analytics');
      setAnalytics(analRes.data.data.analytics);

      // 2) Users
      const usersRes = await API.get('/admin/users');
      setUsersList(usersRes.data.data.users);

      // 3) Pending Seller Applications
      const appsRes = await API.get('/admin/sellers/pending');
      setSellerApps(appsRes.data.data.applications);

      // 4) CMS Lists
      // Categories list fallback from backend categories or products logic
      const coupRes = await API.get('/coupons');
      setCoupons(coupRes.data.data.coupons || []);
      
      // Setting static mock lists for categories/brands to display in CMS
      setCategories([
        { _id: '661000000000000000000001', name: 'Electronics', description: 'Gadgets, appliances, and accessories.' },
        { _id: '661000000000000000000002', name: 'Clothing', description: 'Apparel, footwear, and accessories.' },
        { _id: '661000000000000000000003', name: 'Home Appliances', description: 'Appliances for home utilities.' },
      ]);
      setBrands([
        { _id: '662000000000000000000001', name: 'Sony', description: 'Sony Electronics.' },
        { _id: '662000000000000000000002', name: 'Adidas', description: 'Adidas Sports.' },
      ]);
    } catch (err) {
      toast.error('Failed to load administrative analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleUserStatusToggle = async (userId, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'blocked' : 'active';
    try {
      await API.patch('/admin/users/status', { userId, status: nextStatus });
      toast.success(`User status changed to ${nextStatus}.`);
      loadAllData();
    } catch (err) {
      toast.error('Failed to update user status.');
    }
  };

  const handleSellerVerification = async (sellerId, action) => {
    try {
      await API.post('/admin/sellers/verify', { sellerId, action });
      toast.success(`Seller application ${action}ed.`);
      loadAllData();
    } catch (err) {
      toast.error('Verification update failed.');
    }
  };

  // CMS category submit
  const handleCatSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/admin/categories', { name: catName, description: catDesc });
      toast.success('Category created.');
      setCatName('');
      setCatDesc('');
      setShowCatForm(false);
      loadAllData();
    } catch (err) {
      toast.error('Failed to create category.');
    }
  };

  // CMS brand submit
  const handleBrandSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/admin/brands', { name: brandName, description: brandDesc });
      toast.success('Brand created.');
      setBrandName('');
      setBrandDesc('');
      setShowBrandForm(false);
      loadAllData();
    } catch (err) {
      toast.error('Failed to create brand.');
    }
  };

  // CMS coupon submit
  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/admin/coupons', {
        code: couponCode,
        discountType: couponType,
        discountValue: Number(couponVal),
        minCartValue: Number(couponMin),
        maxDiscountAmount: Number(couponMax),
        startDate: new Date(couponStart),
        endDate: new Date(couponEnd),
      });
      toast.success('Coupon created.');
      setCouponCode('');
      setCouponVal(0);
      setCouponMin(0);
      setCouponMax(0);
      setCouponStart('');
      setCouponEnd('');
      setShowCouponForm(false);
      loadAllData();
    } catch (err) {
      toast.error('Failed to create coupon.');
    }
  };

  const handleDeleteCoupon = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      await API.delete(`/admin/coupons/${id}`);
      toast.success('Coupon deleted.');
      loadAllData();
    } catch (err) {
      toast.error('Failed to delete coupon.');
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
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-808 shadow-sm space-y-4">
          <div className="text-center pb-4 border-b border-slate-50 dark:border-slate-850">
            <span className="text-2xl">🛡️</span>
            <h2 className="font-extrabold text-lg mt-2">Admin Panel</h2>
            <p className="text-xs text-slate-500">Platform Analytics & Management</p>
          </div>

          <div className="flex flex-col gap-1">
            {[
              { id: 'analytics', label: 'Dashboard Reports', icon: LayoutDashboard },
              { id: 'users', label: 'Users Management', icon: Users },
              { id: 'sellers', label: 'Seller Approvals', icon: UserCheck },
              { id: 'cms', label: 'CMS Control', icon: Settings },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); }}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500'}`}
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
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {[
                { label: 'Platform Sales', value: `INR ${analytics.totalSales}`, icon: BarChart, color: 'text-indigo-650' },
                { label: 'Customers', value: analytics.totalCustomers, icon: Users, color: 'text-purple-650' },
                { label: 'Sellers', value: analytics.totalSellers, icon: UserCheck, color: 'text-emerald-500' },
                { label: 'Items Listed', value: analytics.totalProducts, icon: ArrowUpRight, color: 'text-amber-500' },
              ].map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <div key={i} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-xxs text-slate-500 uppercase font-semibold">{stat.label}</span>
                      <span className="text-xl font-extrabold block">{stat.value}</span>
                    </div>
                    <div className={`p-2 bg-slate-50 dark:bg-slate-950/20 rounded-xl ${stat.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Category sales breakdown */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="font-bold text-lg">Product Listing Category Breakdown</h3>
              {analytics.categoryBreakdown?.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">No categories mapped.</div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {analytics.categoryBreakdown?.map((cat) => (
                    <div key={cat.name} className="p-4 bg-slate-50 dark:bg-slate-950/20 rounded-xl border border-slate-100 dark:border-slate-850">
                      <span className="text-xs text-slate-400 font-medium block uppercase">{cat.name}</span>
                      <span className="text-2xl font-extrabold">{cat.count} Items</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* Tab 2: Users Management */}
        {activeTab === 'users' && (
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-lg">Platform Registered Accounts</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-450 uppercase font-bold">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Role</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((u) => (
                    <tr key={u._id} className="border-b border-slate-50 dark:border-slate-850">
                      <td className="py-3 font-bold">{u.name}</td>
                      <td className="py-3 text-slate-500">{u.email}</td>
                      <td className="py-3 font-semibold uppercase">{u.role}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xxs font-bold uppercase ${u.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleUserStatusToggle(u._id, u.status)}
                          className={`px-3 py-1 text-xxs font-bold rounded-lg border transition-colors ${u.status === 'active' ? 'border-red-200 text-red-500 hover:bg-red-50/10' : 'border-emerald-200 text-emerald-500 hover:bg-emerald-50/10'}`}
                        >
                          {u.status === 'active' ? 'Block' : 'Unblock'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Seller Approvals */}
        {activeTab === 'sellers' && (
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-lg">Pending Seller Registration Applications</h3>
            
            {sellerApps.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">No pending seller registrations.</div>
            ) : (
              <div className="space-y-4">
                {sellerApps.map((app) => (
                  <div key={app._id} className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-xl flex items-center justify-between text-xs">
                    <div className="space-y-1">
                      <span className="font-bold text-sm block">{app.storeName}</span>
                      <p className="text-slate-400">Merchant: {app.user?.name} &bull; {app.user?.email}</p>
                      <p><span className="font-semibold">Company:</span> {app.companyName}</p>
                      <p><span className="font-semibold">Tax ID:</span> {app.taxId}</p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSellerVerification(app._id, 'reject')}
                        className="px-3 py-1.5 border border-red-205 text-red-500 rounded font-semibold"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleSellerVerification(app._id, 'approve')}
                        className="px-3 py-1.5 bg-emerald-500 text-white rounded font-semibold shadow-sm"
                      >
                        Approve Merchant
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: CMS Management */}
        {activeTab === 'cms' && (
          <div className="space-y-6">
            
            {/* CMS Category Section */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-808 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg">Category System CRUD</h3>
                <button
                  onClick={() => setShowCatForm(!showCatForm)}
                  className="flex items-center gap-1 bg-indigo-600 text-white text-xxs font-semibold px-3 py-1.5 rounded-lg"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Category
                </button>
              </div>

              {showCatForm && (
                <form onSubmit={handleCatSubmit} className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-950/20 rounded-xl border border-slate-100 dark:border-slate-850">
                  <div className="space-y-1 text-xs col-span-2 sm:col-span-1">
                    <label className="font-semibold text-slate-500 uppercase tracking-wider block">Category Name</label>
                    <input
                      type="text"
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="e.g. Shoes"
                      className="w-full bg-white border border-slate-100 dark:bg-slate-800 dark:border-slate-700 px-3 py-2 rounded-lg"
                      required
                    />
                  </div>
                  <div className="space-y-1 text-xs col-span-2">
                    <label className="font-semibold text-slate-500 uppercase tracking-wider block">Description</label>
                    <textarea
                      rows="2"
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                      className="w-full bg-white border border-slate-100 dark:bg-slate-800 dark:border-slate-700 px-3 py-2 rounded-lg"
                    />
                  </div>
                  <div className="col-span-2 flex gap-2 justify-end">
                    <button type="submit" className="px-4 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg shadow-sm">Save</button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {categories.map((c) => (
                  <div key={c._id} className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-xl relative flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-white block">{c.name}</span>
                      <span className="text-slate-400 font-medium line-clamp-1">{c.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CMS Coupons Section */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-808 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg">Coupons System CRUD</h3>
                <button
                  onClick={() => setShowCouponForm(!showCouponForm)}
                  className="flex items-center gap-1 bg-indigo-650 text-white text-xxs font-semibold px-3 py-1.5 rounded-lg"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Coupon
                </button>
              </div>

              {showCouponForm && (
                <form onSubmit={handleCouponSubmit} className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-950/20 rounded-xl border border-slate-100 dark:border-slate-850 text-xs">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500 uppercase tracking-wider block">Coupon Code</label>
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. FESTIVE20"
                      className="w-full bg-white border border-slate-100 dark:bg-slate-800 dark:border-slate-700 px-3 py-2 rounded-lg"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500 uppercase tracking-wider block">Discount Type</label>
                    <select
                      value={couponType}
                      onChange={(e) => setCouponType(e.target.value)}
                      className="w-full bg-white border border-slate-100 dark:bg-slate-800 dark:border-slate-700 px-3 py-2 rounded-lg"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (INR)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500 uppercase tracking-wider block">Discount Value</label>
                    <input
                      type="number"
                      value={couponVal}
                      onChange={(e) => setCouponVal(e.target.value)}
                      className="w-full bg-white border border-slate-100 dark:bg-slate-800 dark:border-slate-700 px-3 py-2 rounded-lg"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500 uppercase tracking-wider block">Min. Order Value (INR)</label>
                    <input
                      type="number"
                      value={couponMin}
                      onChange={(e) => setCouponMin(e.target.value)}
                      className="w-full bg-white border border-slate-100 dark:bg-slate-800 dark:border-slate-700 px-3 py-2 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500 uppercase tracking-wider block">Start Date</label>
                    <input
                      type="date"
                      value={couponStart}
                      onChange={(e) => setCouponStart(e.target.value)}
                      className="w-full bg-white border border-slate-100 dark:bg-slate-800 dark:border-slate-700 px-3 py-2 rounded-lg"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500 uppercase tracking-wider block">Expiration Date</label>
                    <input
                      type="date"
                      value={couponEnd}
                      onChange={(e) => setCouponEnd(e.target.value)}
                      className="w-full bg-white border border-slate-100 dark:bg-slate-800 dark:border-slate-700 px-3 py-2 rounded-lg"
                      required
                    />
                  </div>
                  <div className="col-span-2 flex gap-2 justify-end">
                    <button type="submit" className="px-4 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg shadow-sm">Save Coupon</button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {coupons.map((c) => (
                  <div key={c._id} className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-xl relative flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-white block uppercase">{c.code}</span>
                      <span className="text-slate-400 font-medium">{c.discountType === 'percentage' ? `${c.discountValue}% Off` : `INR ${c.discountValue} Off`}</span>
                    </div>
                    <button
                      onClick={() => handleDeleteCoupon(c._id)}
                      className="text-red-500 hover:text-red-650 p-1.5 rounded-full hover:bg-red-50/10"
                      title="Delete Coupon"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
