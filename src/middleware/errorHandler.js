/**
 * 统一错误处理中间件
 */

// 自定义错误类
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// 错误类型映射
const errorTypes = {
  ValidationError: { statusCode: 400, message: '数据验证失败' },
  UnauthorizedError: { statusCode: 401, message: '未授权访问' },
  ForbiddenError: { statusCode: 403, message: '禁止访问' },
  NotFoundError: { statusCode: 404, message: '资源不存在' },
  ConflictError: { statusCode: 409, message: '资源冲突' },
  InternalServerError: { statusCode: 500, message: '服务器内部错误' }
};

/**
 * 开发环境错误格式化
 */
const formatErrorDev = (err) => {
  return {
    success: false,
    message: err.message,
    error: {
      name: err.name,
      stack: err.stack
    }
  };
};

/**
 * 生产环境错误格式化
 */
const formatErrorProd = (err) => {
  // 已知错误类型，返回简化的错误信息
  if (err.isOperational) {
    return {
      success: false,
      message: err.message
    };
  }

  // 未知错误，不泄露内部信息
  console.error('Unexpected error:', err);
  return {
    success: false,
    message: '服务器内部错误'
  };
};

/**
 * 处理 Sequelize 验证错误
 */
const handleSequelizeValidationError = (err) => {
  const message = err.errors.map(e => e.message).join(', ');
  return new AppError(message, 400);
};

/**
 * 处理 Sequelize 唯一约束错误
 */
const handleSequelizeUniqueConstraintError = (err) => {
  const field = err.errors[0]?.path || '字段';
  return new AppError(`${field}已存在`, 409);
};

/**
 * 处理 JWT 错误
 */
const handleJWTError = (err) => {
  if (err.name === 'JsonWebTokenError') {
    return new AppError('无效的令牌', 401);
  }
  if (err.name === 'TokenExpiredError') {
    return new AppError('令牌已过期', 401);
  }
  return new AppError('认证失败', 401);
};

/**
 * 404 处理中间件
 */
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `路由 ${req.method} ${req.originalUrl} 不存在`
  });
};

/**
 * 全局错误处理中间件
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // 记录错误日志
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    timestamp: new Date().toISOString()
  });

  // 处理不同类型的错误
  if (err.name === 'SequelizeValidationError') {
    error = handleSequelizeValidationError(err);
  } else if (err.name === 'SequelizeUniqueConstraintError') {
    error = handleSequelizeUniqueConstraintError(err);
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    error = handleJWTError(err);
  } else if (err.name === 'MulterError') {
    error = new AppError(err.message, 400);
  }

  // 根据环境返回错误信息
  const isProduction = process.env.NODE_ENV === 'production';

  res.status(error.statusCode || 500).json(
    isProduction ? formatErrorProd(error) : formatErrorDev(error)
  );
};

/**
 * 异步处理包装器
 * 捕获异步函数中的错误并传递给错误处理中间件
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  AppError,
  errorHandler,
  notFoundHandler,
  asyncHandler,
  errorTypes
};