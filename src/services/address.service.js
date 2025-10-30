const AddressModel = require('../models/address.model');
const UserModel = require('../models/user.model');

class AddressService {
  // 获取用户的所有地址
  async getUserAddresses(userId) {
    try {
      const userExists = await UserModel.findById(userId);
      if (!userExists) {
        throw new Error('User not found');
      }

      const addresses = await AddressModel.findByUserId(userId);
      return {
        success: true,
        data: addresses,
        count: addresses.length
      };
    } catch (error) {
      throw new Error(`Failed to get user addresses: ${error.message}`);
    }
  }

  // 根据ID获取地址
  async getAddressById(addressId) {
    try {
      const address = await AddressModel.findById(addressId);
      if (!address) {
        throw new Error('Address not found');
      }
      return {
        success: true,
        data: address
      };
    } catch (error) {
      throw new Error(`Failed to get address: ${error.message}`);
    }
  }

  // 创建地址
  async createAddress(addressData) {
    try {
      const { user_id } = addressData;

      const userExists = await AddressModel.userExists(user_id);
      if (!userExists) {
        throw new Error('User not found or inactive');
      }

      const newAddress = await AddressModel.create(addressData);
      return {
        success: true,
        data: newAddress,
        message: 'Address created successfully'
      };
    } catch (error) {
      if (error.code === '23503') {
        throw new Error('User does not exist');
      }
      if (error.code === '23505') {
        throw new Error('User already has a default address');
      }
      throw new Error(`Failed to create address: ${error.message}`);
    }
  }

  // 更新地址
  async updateAddress(addressId, addressData) {
    try {
      const existingAddress = await AddressModel.findById(addressId);
      if (!existingAddress) {
        throw new Error('Address not found');
      }

      if (addressData.user_id && addressData.user_id !== existingAddress.user_id) {
        throw new Error('Cannot change address ownership');
      }

      const updatedAddress = await AddressModel.update(addressId, {
        ...addressData,
        user_id: existingAddress.user_id
      });

      return {
        success: true,
        data: updatedAddress,
        message: 'Address updated successfully'
      };
    } catch (error) {
      if (error.code === '23505') {
        throw new Error('User already has a default address');
      }
      throw new Error(`Failed to update address: ${error.message}`);
    }
  }

  // 删除地址
  async deleteAddress(addressId) {
    try {
      const deletedAddress = await AddressModel.delete(addressId);
      if (!deletedAddress) {
        throw new Error('Address not found');
      }

      return {
        success: true,
        data: deletedAddress,
        message: 'Address deleted successfully'
      };
    } catch (error) {
      throw new Error(`Failed to delete address: ${error.message}`);
    }
  }

  // 设置默认地址
  async setDefaultAddress(addressId, userId) {
    try {
      const address = await AddressModel.findById(addressId);
      if (!address) {
        throw new Error('Address not found');
      }

      if (address.user_id !== userId) {
        throw new Error('Address does not belong to the specified user');
      }

      const defaultAddress = await AddressModel.setDefaultAddress(addressId, userId);
      return {
        success: true,
        data: defaultAddress,
        message: 'Default address set successfully'
      };
    } catch (error) {
      throw new Error(`Failed to set default address: ${error.message}`);
    }
  }

  // 获取用户的默认地址
  async getDefaultAddress(userId) {
    try {
      const userExists = await UserModel.findById(userId);
      if (!userExists) {
        throw new Error('User not found');
      }

      const defaultAddress = await AddressModel.getDefaultAddress(userId);
      return {
        success: true,
        data: defaultAddress,
        message: defaultAddress ? 'Default address found' : 'No default address set'
      };
    } catch (error) {
      throw new Error(`Failed to get default address: ${error.message}`);
    }
  }
}

module.exports = new AddressService();
