const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');

class UserModel {
  // 初始化用户表
  static async initTable() {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          username VARCHAR(50) UNIQUE NOT NULL,
          email VARCHAR(100) UNIQUE NOT NULL,
          password VARCHAR(100) NOT NULL,
          full_name VARCHAR(100),
          age INT CHECK (age >= 0),
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      console.log('✅ Users table initialized successfully');
      return true;
    } catch (error) {
      console.error('❌ Users table initialization failed:', error);
      throw error;
    }
  }

  // 获取所有用户
  static async findAll() {
    const result = await pool.query(
      `SELECT id, username, email, full_name, age, is_active, created_at, updated_at 
       FROM users 
       ORDER BY created_at DESC`
    );
    return result.rows;
  }

  // 根据ID查找用户
  static async findById(id) {
    const result = await pool.query(
      `SELECT id, username, email, full_name, age, is_active, created_at, updated_at 
       FROM users 
       WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  }

  // 根据用户名查找
  static async findByUsername(username) {
    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );
    return result.rows[0];
  }

  // 根据邮箱查找
  static async findByEmail(email) {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  }

  // 创建用户
  static async create(userData) {
    const { username, email, password, full_name, age } = userData;
    const result = await pool.query(
      `INSERT INTO users (username, email, password, full_name, age) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, username, email, full_name, age, is_active, created_at`,
      [username, email, password, full_name, age]
    );
    return result.rows[0];
  }

  // 更新用户
  static async update(id, userData) {
    const { username, email, full_name, age, is_active } = userData;
    const result = await pool.query(
      `UPDATE users 
       SET username = $1, email = $2, full_name = $3, age = $4, 
           is_active = $5, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $6 
       RETURNING id, username, email, full_name, age, is_active, created_at, updated_at`,
      [username, email, full_name, age, is_active, id]
    );
    return result.rows[0];
  }

  // 删除用户
  static async delete(id) {
    const result = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING id, username',
      [id]
    );
    return result.rows[0];
  }

  // 检查用户名或邮箱是否已存在（排除当前用户）
  static async isUsernameOrEmailExists(username, email, excludeUserId = null) {
    let query = 'SELECT id FROM users WHERE (username = $1 OR email = $2)';
    const params = [username, email];

    if (excludeUserId) {
      query += ' AND id != $3';
      params.push(excludeUserId);
    }

    const result = await pool.query(query, params);
    return result.rows.length > 0;
  }
}

module.exports = UserModel;
