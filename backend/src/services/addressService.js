const addressRepository = require('../repositories/addressRepository');
const AppError = require('../utils/appError');

class AddressService {
  async getAddresses(userId) {
    return await addressRepository.findByUserId(userId);
  }

  async addAddress(userId, addressData) {
    // If it's the first address, make it default
    const existing = await addressRepository.findByUserId(userId);
    const isDefault = existing.length === 0 ? true : !!addressData.isDefault;

    return await addressRepository.create({
      ...addressData,
      user: userId,
      isDefault,
    });
  }

  async updateAddress(addressId, userId, updateData) {
    const address = await addressRepository.update(addressId, userId, updateData);
    if (!address) {
      throw new AppError('Address not found or unauthorized.', 404);
    }
    return address;
  }

  async deleteAddress(addressId, userId) {
    const address = await addressRepository.delete(addressId, userId);
    if (!address) {
      throw new AppError('Address not found or unauthorized.', 404);
    }
    return address;
  }
}

module.exports = new AddressService();
