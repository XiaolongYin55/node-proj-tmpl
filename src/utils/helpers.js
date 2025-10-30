// 响应格式化工具
const responseFormatter = (success, data = null, message = '', code = 200) => {
  return {
    success,
    data,
    message,
    code,
    timestamp: new Date().toISOString()
  };
};

// 错误响应格式化
const errorResponse = (message, code = 500) => {
  return responseFormatter(false, null, message, code);
};

// 成功响应格式化
const successResponse = (data, message = 'Success', code = 200) => {
  return responseFormatter(true, data, message, code);
};

// 验证UUID格式
const isValidUUID = (uuid) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

module.exports = {
  responseFormatter,
  errorResponse,
  successResponse,
  isValidUUID
};
