const Address = require('../models/Address');

class AddressRepository {
  async findByUserId(userId) {
    return await Address.find({ user: userId });
  }

  async findById(id) {
    return await Address.findById(id);
  }

  async create(addressData) {
    return await Address.create(addressData);
  }

  async update(id, userId, updateData) {
    // Ensure the address belongs to the user
    return await Address.findOneAndUpdate(
      { _id: id, user: userId },
      updateData,
      { new: true, runValidators: true }
    );
  }

  async delete(id, userId) {
    return await Address.findOneAndDelete({ _id: id, user: userId });
  }
}

module.exports = new AddressRepository();
