const adminService = require('../services/adminService');

class AdminController {
  async getAnalytics(req, res, next) {
    try {
      const analytics = await adminService.getPlatformAnalytics();
      res.status(200).json({
        status: 'success',
        data: { analytics },
      });
    } catch (err) {
      next(err);
    }
  }

  async getUsers(req, res, next) {
    try {
      const { role } = req.query;
      const users = await adminService.getUsers(role);
      res.status(200).json({
        status: 'success',
        results: users.length,
        data: { users },
      });
    } catch (err) {
      next(err);
    }
  }

  async updateUserStatus(req, res, next) {
    try {
      const { userId, status } = req.body;
      const user = await adminService.updateUserStatus(userId, status);
      res.status(200).json({
        status: 'success',
        message: `User status changed to ${status}.`,
        data: { user },
      });
    } catch (err) {
      next(err);
    }
  }

  async getPendingSellers(req, res, next) {
    try {
      const applications = await adminService.getPendingSellerApplications();
      res.status(200).json({
        status: 'success',
        results: applications.length,
        data: { applications },
      });
    } catch (err) {
      next(err);
    }
  }

  async approveSeller(req, res, next) {
    try {
      const { sellerId, action } = req.body; // action: 'approve' or 'reject'
      const seller = await adminService.approveOrRejectSeller(sellerId, action);

      res.status(200).json({
        status: 'success',
        message: `Seller application was ${action}ed.`,
        data: { seller },
      });
    } catch (err) {
      next(err);
    }
  }

  // CMS: CATEGORY CRUD
  async createCategory(req, res, next) {
    try {
      const category = await adminService.createCategory(req.body);
      res.status(201).json({ status: 'success', data: { category } });
    } catch (err) {
      next(err);
    }
  }

  async updateCategory(req, res, next) {
    try {
      const category = await adminService.updateCategory(req.params.id, req.body);
      res.status(200).json({ status: 'success', data: { category } });
    } catch (err) {
      next(err);
    }
  }

  async deleteCategory(req, res, next) {
    try {
      await adminService.deleteCategory(req.params.id);
      res.status(200).json({ status: 'success', message: 'Category deleted.' });
    } catch (err) {
      next(err);
    }
  }

  // CMS: BRAND CRUD
  async createBrand(req, res, next) {
    try {
      const brand = await adminService.createBrand(req.body);
      res.status(201).json({ status: 'success', data: { brand } });
    } catch (err) {
      next(err);
    }
  }

  async updateBrand(req, res, next) {
    try {
      const brand = await adminService.updateBrand(req.params.id, req.body);
      res.status(200).json({ status: 'success', data: { brand } });
    } catch (err) {
      next(err);
    }
  }

  async deleteBrand(req, res, next) {
    try {
      await adminService.deleteBrand(req.params.id);
      res.status(200).json({ status: 'success', message: 'Brand deleted.' });
    } catch (err) {
      next(err);
    }
  }

  // CMS: COUPON CRUD
  async createCoupon(req, res, next) {
    try {
      const coupon = await adminService.createCoupon(req.body);
      res.status(201).json({ status: 'success', data: { coupon } });
    } catch (err) {
      next(err);
    }
  }

  async updateCoupon(req, res, next) {
    try {
      const coupon = await adminService.updateCoupon(req.params.id, req.body);
      res.status(200).json({ status: 'success', data: { coupon } });
    } catch (err) {
      next(err);
    }
  }

  async deleteCoupon(req, res, next) {
    try {
      await adminService.deleteCoupon(req.params.id);
      res.status(200).json({ status: 'success', message: 'Coupon deleted.' });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AdminController();
