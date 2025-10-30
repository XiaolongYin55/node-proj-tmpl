const express = require('express');
const userRoutes = require('./routes/user.routes');
const addressRoutes = require('./routes/address.routes');
const UserModel = require('./models/user.model');
const AddressModel = require('./models/address.model');
const { errorHandler, notFoundHandler } = require('./middlewares/error.middleware');

class App {
  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  // 初始化中间件
  initializeMiddlewares() {
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
  }

  // 初始化路由
  initializeRoutes() {
    // 健康检查路由
    this.app.get('/health', (req, res) => {
      res.status(200).json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
      });
    });

    // 数据库初始化路由
    this.app.get('/init', async (req, res) => {
      try {
        // 先创建用户表，再创建地址表
        await UserModel.initTable();
        console.log('✅ Users table created');
        
        // 等待一小段时间确保用户表创建完成
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        await AddressModel.initTable();
        console.log('✅ Addresses table created');
        
        res.status(200).json({
          success: true,
          message: 'Database initialized successfully'
        });
      } catch (error) {
        console.error('❌ Database initialization failed:', error);
        res.status(500).json({
          success: false,
          message: error.message
        });
      }
    });

    // API 路由
    this.app.use('/api/users', userRoutes);
    this.app.use('/api/addresses', addressRoutes);

    // 根路由
    this.app.get('/', (req, res) => {
      res.status(200).json({
        success: true,
        message: 'Welcome to Node.js + PostgreSQL REST API',
        version: '1.0.0',
        endpoints: {
          health: 'GET /health',
          init: 'GET /init',
          users: {
            getAll: 'GET /api/users',
            getById: 'GET /api/users/:id',
            create: 'POST /api/users',
            update: 'PUT /api/users/:id',
            delete: 'DELETE /api/users/:id'
          },
          addresses: {
            getUserAddresses: 'GET /api/users/:userId/addresses',
            getById: 'GET /api/addresses/:addressId',
            create: 'POST /api/addresses',
            update: 'PUT /api/addresses/:addressId',
            delete: 'DELETE /api/addresses/:addressId',
            setDefault: 'PATCH /api/users/:userId/addresses/:addressId/default',
            getDefault: 'GET /api/users/:userId/addresses/default'
          }
        }
      });
    });
  }

  // 初始化错误处理
  initializeErrorHandling() {
    this.app.use(notFoundHandler);
    this.app.use(errorHandler);
  }

  // 启动应用
  start(port) {
    this.app.listen(port, () => {
      console.log(`🚀 Server is running on http://localhost:${port}`);
      console.log(`📚 API Documentation: http://localhost:${port}`);
      console.log(`❤️  Health check: http://localhost:${port}/health`);
    });
  }
}

module.exports = App;
