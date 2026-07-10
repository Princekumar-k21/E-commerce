const User = require('../models/User');
const Seller = require('../models/Seller');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const Coupon = require('../models/Coupon');
const AppError = require('../utils/appError');

class AdminService {
  /**
   * Platform Analytics for Admin Dashboard
   */
  async getPlatformAnalytics() {
    // 1) Total System Sales (Completed orders only)
    const salesStats = await Order.aggregate([
      { $match: { paymentStatus: 'Completed' } },
      { $group: { _id: null, totalSales: { $sum: '$totalAmount' } } },
    ]);
    const totalSales = salesStats.length > 0 ? salesStats[0].totalSales : 0;

    // 2) User accounts count by role
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalSellers = await User.countDocuments({ role: 'seller' });

    // 3) Product and Category Counts
    const totalProducts = await Product.countDocuments();
    const totalCategories = await Category.countDocuments();

    // 4) Category breakdown
    const categoryBreakdown = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryDetails',
        },
      },
      { $unwind: '$categoryDetails' },
      {
        $project: {
          name: '$categoryDetails.name',
          count: 1,
        },
      },
    ]);

    return {
      totalSales,
      totalCustomers,
      totalSellers,
      totalProducts,
      totalCategories,
      categoryBreakdown,
    };
  }

  /**
   * User Management
   */
  async getUsers(roleFilter = '') {
    const filter = {};
    if (roleFilter) {
      filter.role = roleFilter;
    }
    return await User.find(filter).select('-refreshTokens');
  }

  async updateUserStatus(userId, status) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    user.status = status;
    await user.save({ validateBeforeSave: false });

    // If seller is blocked, block products too
    if (user.role === 'seller' && status === 'blocked') {
      const sellerProfile = await Seller.findOne({ user: userId });
      if (sellerProfile) {
        sellerProfile.status = 'blocked';
        await sellerProfile.save();
        await Product.updateMany({ seller: sellerProfile._id }, { status: 'draft' });
      }
    }

    return user;
  }

  /**
   * Seller Verification Flows
   */
  async getPendingSellerApplications() {
    return await Seller.find({ status: 'pending' }).populate('user', 'name email');
  }

  async approveOrRejectSeller(sellerId, action) {
    const seller = await Seller.findById(sellerId);
    if (!seller) {
      throw new AppError('Seller application profile not found.', 404);
    }

    const user = await User.findById(seller.user);

    if (action === 'approve') {
      seller.status = 'approved';
      if (user) {
        user.status = 'active';
        user.role = 'seller';
        await user.save({ validateBeforeSave: false });
      }
    } else if (action === 'reject') {
      seller.status = 'rejected';
      if (user) {
        user.status = 'active'; // Reset back to customer access status
        user.role = 'customer';
        await user.save({ validateBeforeSave: false });
      }
    }

    await seller.save();
    return seller;
  }

  /**
   * CMS operations: Categories CRUD
   */
  async createCategory(categoryData) {
    return await Category.create(categoryData);
  }

  async updateCategory(categoryId, updateData) {
    const category = await Category.findByIdAndUpdate(categoryId, updateData, {
      new: true,
      runValidators: true,
    });
    if (!category) {
      throw new AppError('Category not found.', 404);
    }
    return category;
  }

  async deleteCategory(categoryId) {
    const category = await Category.findByIdAndDelete(categoryId);
    if (!category) {
      throw new AppError('Category not found.', 404);
    }
    return category;
  }

  /**
   * CMS operations: Brands CRUD
   */
  async createBrand(brandData) {
    return await Brand.create(brandData);
  }

  async updateBrand(brandId, updateData) {
    const brand = await Brand.findByIdAndUpdate(brandId, updateData, {
      new: true,
      runValidators: true,
    });
    if (!brand) {
      throw new AppError('Brand not found.', 404);
    }
    return brand;
  }

  async deleteBrand(brandId) {
    const brand = await Brand.findByIdAndDelete(brandId);
    if (!brand) {
      throw new AppError('Brand not found.', 404);
    }
    return brand;
  }

  /**
   * CMS operations: Coupons CRUD
   */
  async createCoupon(couponData) {
    return await Coupon.create(couponData);
  }

  async updateCoupon(couponId, updateData) {
    const coupon = await Coupon.findByIdAndUpdate(couponId, updateData, {
      new: true,
      runValidators: true,
    });
    if (!coupon) {
      throw new AppError('Coupon not found.', 404);
    }
    return coupon;
  }

  async deleteCoupon(couponId) {
    const coupon = await Coupon.findByIdAndDelete(couponId);
    if (!coupon) {
      throw new AppError('Coupon not found.', 404);
    }
    return coupon;
  }
}

module.exports = new AdminService();
