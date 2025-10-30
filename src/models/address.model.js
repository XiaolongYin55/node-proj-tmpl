const pool = require('../config/db');

class AddressModel {
  // 初始化地址表
  static async initTable() {
    try {
      // 先删除可能存在的表（如果之前创建失败）
      await pool.query('DROP TABLE IF EXISTS addresses CASCADE');
      
      await pool.query(`
        CREATE TABLE addresses (
          address_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL,
          address_line1 VARCHAR(255) NOT NULL,
          address_line2 VARCHAR(255),
          city VARCHAR(100) NOT NULL,
          state VARCHAR(100),
          country VARCHAR(100) NOT NULL DEFAULT 'US',
          postal_code VARCHAR(20) NOT NULL,
          address_type VARCHAR(20) DEFAULT 'home' CHECK (address_type IN ('home', 'work', 'billing', 'shipping')),
          is_default BOOLEAN DEFAULT false,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          
          CONSTRAINT fk_user 
            FOREIGN KEY (user_id) 
            REFERENCES users(id) 
            ON DELETE CASCADE
        )
      `);

      // 创建部分唯一索引来代替 WHERE 约束
      await pool.query(`
        CREATE UNIQUE INDEX unique_default_address 
        ON addresses (user_id) 
        WHERE (is_default = true)
      `);

      await pool.query(`
        CREATE INDEX idx_addresses_user_id 
        ON addresses(user_id)
      `);

      await pool.query(`
        CREATE INDEX idx_addresses_city 
        ON addresses(city)
      `);

      console.log('✅ Addresses table initialized successfully');
      return true;
    } catch (error) {
      console.error('❌ Addresses table initialization failed:', error);
      throw error;
    }
  }

  // 获取用户的所有地址
  static async findByUserId(userId) {
    const result = await pool.query(
      `SELECT address_id, user_id, address_line1, address_line2, 
              city, state, country, postal_code, address_type, 
              is_default, created_at, updated_at
       FROM addresses 
       WHERE user_id = $1 
       ORDER BY is_default DESC, created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  // 根据地址ID查找
  static async findById(addressId) {
    const result = await pool.query(
      `SELECT address_id, user_id, address_line1, address_line2, 
              city, state, country, postal_code, address_type, 
              is_default, created_at, updated_at
       FROM addresses 
       WHERE address_id = $1`,
      [addressId]
    );
    return result.rows[0];
  }

  // 创建地址
  static async create(addressData) {
    const { user_id, address_line1, address_line2, city, state, country, postal_code, address_type, is_default } = addressData;
    
    // 如果是默认地址，先取消该用户的其他默认地址
    if (is_default) {
      await pool.query(
        'UPDATE addresses SET is_default = false WHERE user_id = $1 AND is_default = true',
        [user_id]
      );
    }

    const result = await pool.query(
      `INSERT INTO addresses (user_id, address_line1, address_line2, city, state, country, postal_code, address_type, is_default) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING address_id, user_id, address_line1, address_line2, city, state, country, postal_code, address_type, is_default, created_at`,
      [user_id, address_line1, address_line2, city, state, country, postal_code, address_type, is_default || false]
    );
    return result.rows[0];
  }

  // 更新地址
  static async update(addressId, addressData) {
    const { address_line1, address_line2, city, state, country, postal_code, address_type, is_default, user_id } = addressData;
    
    // 如果是默认地址，先取消该用户的其他默认地址
    if (is_default && user_id) {
      await pool.query(
        'UPDATE addresses SET is_default = false WHERE user_id = $1 AND is_default = true AND address_id != $2',
        [user_id, addressId]
      );
    }

    const result = await pool.query(
      `UPDATE addresses 
       SET address_line1 = $1, address_line2 = $2, city = $3, state = $4, 
           country = $5, postal_code = $6, address_type = $7, is_default = $8,
           updated_at = CURRENT_TIMESTAMP
       WHERE address_id = $9 
       RETURNING address_id, user_id, address_line1, address_line2, city, state, country, postal_code, address_type, is_default, created_at, updated_at`,
      [address_line1, address_line2, city, state, country, postal_code, address_type, is_default, addressId]
    );
    return result.rows[0];
  }

  // 删除地址
  static async delete(addressId) {
    const result = await pool.query(
      'DELETE FROM addresses WHERE address_id = $1 RETURNING address_id, user_id',
      [addressId]
    );
    return result.rows[0];
  }

  // 检查用户是否存在
  static async userExists(userId) {
    const result = await pool.query(
      'SELECT id FROM users WHERE id = $1 AND is_active = true',
      [userId]
    );
    return result.rows.length > 0;
  }

  // 设置默认地址
  static async setDefaultAddress(addressId, userId) {
    // 先取消该用户的所有默认地址
    await pool.query(
      'UPDATE addresses SET is_default = false WHERE user_id = $1',
      [userId]
    );

    // 设置新的默认地址
    const result = await pool.query(
      'UPDATE addresses SET is_default = true WHERE address_id = $1 AND user_id = $2 RETURNING *',
      [addressId, userId]
    );
    return result.rows[0];
  }

  // 获取用户的默认地址
  static async getDefaultAddress(userId) {
    const result = await pool.query(
      'SELECT * FROM addresses WHERE user_id = $1 AND is_default = true',
      [userId]
    );
    return result.rows[0];
  }
}

module.exports = AddressModel;
