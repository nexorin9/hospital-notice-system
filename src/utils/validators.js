/**
 * 验证规则工具
 */

const { body, param, query, validationResult } = require('express-validator');

/**
 * 验证错误处理
 * @param {object} req - 请求对象
 * @returns {array} 验证错误数组
 */
const handleValidationErrors = (req) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return errors.array().map(err => ({
      field: err.path,
      message: err.msg
    }));
  }
  return null;
};

/**
 * 用户名验证规则
 */
const validateUsername = () => {
  return body('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('用户名长度应为3-50个字符')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('用户名只能包含字母、数字和下划线');
};

/**
 * 密码验证规则
 */
const validatePassword = () => {
  return body('password')
    .isLength({ min: 6, max: 100 })
    .withMessage('密码长度应为6-100个字符');
};

/**
 * 角色验证规则
 */
const validateRole = () => {
  return body('role')
    .isIn(['admin', 'manager', 'user'])
    .withMessage('角色应为 admin, manager 或 user');
};

/**
 * 科室名称验证规则
 */
const validateDepartmentName = () => {
  return body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('科室名称长度应为2-100个字符');
};

/**
 * 科室编码验证规则
 */
const validateDepartmentCode = () => {
  return body('code')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('科室编码长度应为2-50个字符')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('科室编码只能包含字母、数字和下划线');
};

/**
 * 通知标题验证规则
 */
const validateNoticeTitle = () => {
  return body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('通知标题长度应为1-200个字符');
};

/**
 * 通知内容验证规则
 */
const validateNoticeContent = () => {
  return body('content')
    .trim()
    .isLength({ min: 1 })
    .withMessage('通知内容不能为空');
};

/**
 * 优先级验证规则
 */
const validatePriority = () => {
  return body('priority')
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('优先级应为 low, normal, high 或 urgent');
};

/**
 * ID 参数验证规则
 */
const validateIdParam = () => {
  return param('id')
    .isInt({ min: 1 })
    .withMessage('ID 必须为正整数');
};

/**
 * 分页参数验证规则
 */
const validatePagination = () => {
  return [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('页码必须为正整数'),
    query('pageSize')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('每页数量必须为1-100')
  ];
};

/**
 * 搜索关键词验证规则
 */
const validateSearchKeyword = () => {
  return query('keyword')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('关键词长度不能超过100个字符');
};

/**
 * 日期范围验证规则
 */
const validateDateRange = () => {
  return [
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('开始日期应为有效的 ISO8601 格式'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('结束日期应为有效的 ISO8601 格式')
  ];
};

module.exports = {
  handleValidationErrors,
  validateUsername,
  validatePassword,
  validateRole,
  validateDepartmentName,
  validateDepartmentCode,
  validateNoticeTitle,
  validateNoticeContent,
  validatePriority,
  validateIdParam,
  validatePagination,
  validateSearchKeyword,
  validateDateRange
};