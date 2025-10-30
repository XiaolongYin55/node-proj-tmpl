const { errorResponse } = require('../utils/helpers');

// 全局错误处理中间件
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // 数据库错误
  if (err.code === '23505') { // 唯一约束违反
    return res.status(400).json(
      errorResponse('Resource already exists', 400)
    );
  }

  if (err.code === '23503') { // 外键约束违反
    return res.status(400).json(
      errorResponse('Referenced resource not found', 400)
    );
  }

  // 默认错误
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json(
    errorResponse(message, statusCode)
  );
};

// 404 处理中间件
const notFoundHandler = (req, res) => {
  res.status(404).json(
    errorResponse(`Route ${req.originalUrl} not found`, 404)
  );
};

module.exports = {
  errorHandler,
  notFoundHandler
};
