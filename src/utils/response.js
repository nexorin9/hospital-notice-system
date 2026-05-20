/**
 * 统一响应格式工具
 */

/**
 * 成功响应
 * @param {any} data - 响应数据
 * @param {string} message - 成功消息
 * @param {object} meta - 分页等信息
 */
const success = (data = null, message = '操作成功', meta = null) => {
  const response = {
    success: true,
    message
  };

  if (data !== null) {
    response.data = data;
  }

  if (meta) {
    response.meta = meta;
  }

  return response;
};

/**
 * 分页响应
 * @param {array} items - 数据列表
 * @param {number} total - 总数
 * @param {number} page - 当前页
 * @param {number} pageSize - 每页数量
 * @param {string} message - 成功消息
 */
const paginated = (items, total, page, pageSize, message = '操作成功') => {
  const totalPages = Math.ceil(total / pageSize);

  return {
    success: true,
    message,
    data: items,
    meta: {
      total,
      page,
      pageSize,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  };
};

/**
 * 错误响应
 * @param {string} message - 错误消息
 * @param {string} code - 错误代码
 */
const error = (message = '操作失败', code = 'ERROR') => {
  return {
    success: false,
    message,
    code
  };
};

/**
 * 验证错误响应
 * @param {array} errors - 验证错误列表
 */
const validationError = (errors) => {
  return {
    success: false,
    message: '数据验证失败',
    code: 'VALIDATION_ERROR',
    errors
  };
};

module.exports = {
  success,
  paginated,
  error,
  validationError
};