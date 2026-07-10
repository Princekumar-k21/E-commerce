const addressService = require('../services/addressService');

class AddressController {
  async getAddresses(req, res, next) {
    try {
      const addresses = await addressService.getAddresses(req.user._id);
      res.status(200).json({
        status: 'success',
        results: addresses.length,
        data: { addresses },
      });
    } catch (err) {
      next(err);
    }
  }

  async addAddress(req, res, next) {
    try {
      const address = await addressService.addAddress(req.user._id, req.body);
      res.status(201).json({
        status: 'success',
        message: 'Address added successfully.',
        data: { address },
      });
    } catch (err) {
      next(err);
    }
  }

  async updateAddress(req, res, next) {
    try {
      const address = await addressService.updateAddress(req.params.id, req.user._id, req.body);
      res.status(200).json({
        status: 'success',
        message: 'Address updated successfully.',
        data: { address },
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteAddress(req, res, next) {
    try {
      await addressService.deleteAddress(req.params.id, req.user._id);
      res.status(200).json({
        status: 'success',
        message: 'Address deleted successfully.',
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AddressController();
