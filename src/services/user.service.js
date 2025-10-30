const UserModel = require('../models/user.model');
const AddressModel = require('../models/address.model');

class UserService {
  // 获取所有用户（包含地址信息）
  async getAllUsers() {
    try {
      const users = await UserModel.findAll();
      
      // 为每个用户获取地址信息
      const usersWithAddresses = await Promise.all(
        users.map(async (user) => {
          const addresses = await AddressModel.findByUserId(user.id);
          return {
            ...user,
            address: addresses.length > 0 ? this.formatAddress(addresses[0]) : undefined
          };
        })
      );

      return {
        success: true,
        data: usersWithAddresses,
        count: usersWithAddresses.length
      };
    } catch (error) {
      throw new Error(`Failed to get users: ${error.message}`);
    }
  }

  // 根据ID获取用户（包含地址信息）
  async getUserById(userId) {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // 获取用户的地址信息
      const addresses = await AddressModel.findByUserId(userId);
      const userWithAddress = {
        ...user,
        address: addresses.length > 0 ? this.formatAddress(addresses[0]) : undefined
      };

      return {
        success: true,
        data: userWithAddress
      };
    } catch (error) {
      throw new Error(`Failed to get user: ${error.message}`);
    }
  }

  // 格式化地址信息（简化输出）
  formatAddress(address) {
    if (!address) return undefined;
    
    return {
      address_id: address.address_id,
      user_id: address.user_id,
      street: address.address_line1,
      city: address.city,
      state: address.state,
      country: address.country,
      postal_code: address.postal_code,
      address_type: address.address_type,
      is_default: address.is_default
    };
  }

  // 创建用户
  async createUser(userData) {
    try {
      const { username, email } = userData;

      // 检查用户名和邮箱是否已存在
      const exists = await UserModel.isUsernameOrEmailExists(username, email);
      if (exists) {
        throw new Error('Username or email already exists');
      }

      const newUser = await UserModel.create(userData);
      return {
        success: true,
        data: {
          ...newUser,
          address: undefined // 新用户没有地址
        },
        message: 'User created successfully'
      };
    } catch (error) {
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }

  // 更新用户
  async updateUser(userId, userData) {
    try {
      const { username, email } = userData;

      // 检查用户名和邮箱是否被其他用户使用
      const exists = await UserModel.isUsernameOrEmailExists(username, email, userId);
      if (exists) {
        throw new Error('Username or email already taken by another user');
      }

      const updatedUser = await UserModel.update(userId, userData);
      if (!updatedUser) {
        throw new Error('User not found');
      }

      // 获取更新后的地址信息
      const addresses = await AddressModel.findByUserId(userId);
      const userWithAddress = {
        ...updatedUser,
        address: addresses.length > 0 ? this.formatAddress(addresses[0]) : undefined
      };

      return {
        success: true,
        data: userWithAddress,
        message: 'User updated successfully'
      };
    } catch (error) {
      throw new Error(`Failed to update user: ${error.message}`);
    }
  }

  // 删除用户
  async deleteUser(userId) {
    try {
      const deletedUser = await UserModel.delete(userId);
      if (!deletedUser) {
        throw new Error('User not found');
      }

      return {
        success: true,
        data: deletedUser,
        message: 'User deleted successfully'
      };
    } catch (error) {
      throw new Error(`Failed to delete user: ${error.message}`);
    }
  }
}

module.exports = new UserService();
