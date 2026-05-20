const Joi = require('joi');

/**
 * 验证规则集合
 */

// 用户相关验证
const userSchemas = {
  register: Joi.object({
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(30)
      .required()
      .messages({
        'string.min': '用户名至少3个字符',
        'string.max': '用户名最多30个字符',
        'any.required': '用户名不能为空'
      }),
    password: Joi.string()
      .min(6)
      .max(100)
      .required()
      .messages({
        'string.min': '密码至少6个字符',
        'any.required': '密码不能为空'
      }),
    role: Joi.string()
      .valid('admin', 'manager', 'user')
      .default('user'),
    department_id: Joi.number()
      .integer()
      .positive()
  }),

  login: Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
  }),

  updateProfile: Joi.object({
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(30),
    department_id: Joi.number()
      .integer()
      .positive()
  }),

  changePassword: Joi.object({
    oldPassword: Joi.string().required(),
    newPassword: Joi.string()
      .min(6)
      .max(100)
      .required()
  })
};

// 科室相关验证
const departmentSchemas = {
  create: Joi.object({
    name: Joi.string()
      .trim()
      .min(1)
      .max(100)
      .required()
      .messages({
        'string.min': '科室名称不能为空',
        'any.required': '科室名称不能为空'
      }),
    code: Joi.string()
      .trim()
      .alphanum()
      .min(2)
      .max(20)
      .required()
      .messages({
        'string.min': '科室代码至少2个字符',
        'any.required': '科室代码不能为空'
      }),
    parent_id: Joi.number()
      .integer()
      .positive()
      .allow(null)
  }),

  update: Joi.object({
    name: Joi.string()
      .trim()
      .min(1)
      .max(100),
    code: Joi.string()
      .trim()
      .alphanum()
      .min(2)
      .max(20),
    parent_id: Joi.number()
      .integer()
      .positive()
      .allow(null)
  })
};

// 通知相关验证
const noticeSchemas = {
  create: Joi.object({
    title: Joi.string()
      .trim()
      .min(1)
      .max(200)
      .required()
      .messages({
        'string.min': '通知标题不能为空',
        'any.required': '通知标题不能为空'
      }),
    content: Joi.string()
      .min(1)
      .required()
      .messages({
        'string.min': '通知内容不能为空',
        'any.required': '通知内容不能为空'
      }),
    department_id: Joi.number()
      .integer()
      .positive(),
    priority: Joi.string()
      .valid('low', 'medium', 'high', 'urgent')
      .default('medium'),
    category: Joi.string()
      .max(50),
    attachment_ids: Joi.array()
      .items(Joi.number().integer().positive())
  }),

  update: Joi.object({
    title: Joi.string()
      .trim()
      .min(1)
      .max(200),
    content: Joi.string()
      .min(1),
    priority: Joi.string()
      .valid('low', 'medium', 'high', 'urgent'),
    category: Joi.string()
      .max(50),
    status: Joi.string()
      .valid('draft', 'published', 'archived')
  }),

  list: Joi.object({
    page: Joi.number()
      .integer()
      .min(1)
      .default(1),
    limit: Joi.number()
      .integer()
      .min(1)
      .max(100)
      .default(20),
    department_id: Joi.number()
      .integer()
      .positive(),
    priority: Joi.string()
      .valid('low', 'medium', 'high', 'urgent'),
    status: Joi.string()
      .valid('draft', 'published', 'archived'),
    keyword: Joi.string()
      .max(100),
    start_date: Joi.date(),
    end_date: Joi.date()
  })
};

// 通用验证
const commonSchemas = {
  id: Joi.object({
    id: Joi.number()
      .integer()
      .positive()
      .required()
  }),

  pagination: Joi.object({
    page: Joi.number()
      .integer()
      .min(1)
      .default(1),
    limit: Joi.number()
      .integer()
      .min(1)
      .max(100)
      .default(20)
  })
};

/**
 * 验证中间件工厂函数
 * @param {Joi.Schema} schema - Joi 验证模式
 * @param {string} property - 要验证的属性 (body, query, params)
 */
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errorMessages = error.details.map(detail => detail.message);
      return res.status(400).json({
        success: false,
        message: '数据验证失败',
        errors: errorMessages
      });
    }

    // 用验证并清理后的值替换原值
    req[property] = value;
    next();
  };
};

/**
 * 验证请求体
 */
const validateBody = (schema) => validate(schema, 'body');

/**
 * 验证查询参数
 */
const validateQuery = (schema) => validate(schema, 'query');

/**
 * 验证路径参数
 */
const validateParams = (schema) => validate(schema, 'params');

/**
 * 验证文件上传
 */
const validateFileUpload = (req, res, next) => {
  if (!req.file && !req.files) {
    return res.status(400).json({
      success: false,
      message: '请选择要上传的文件'
    });
  }
  next();
};

/**
 * 验证分页参数
 */
const validatePagination = (req, res, next) => {
  const { error, value } = commonSchemas.pagination.validate(req.query, {
    stripUnknown: true
  });

  if (error) {
    return res.status(400).json({
      success: false,
      message: '分页参数错误',
      errors: error.details.map(d => d.message)
    });
  }

  req.pagination = {
    page: parseInt(value.page),
    limit: parseInt(value.limit),
    offset: (parseInt(value.page) - 1) * parseInt(value.limit)
  };
  next();
};

module.exports = {
  userSchemas,
  departmentSchemas,
  noticeSchemas,
  commonSchemas,
  validate,
  validateBody,
  validateQuery,
  validateParams,
  validateFileUpload,
  validatePagination
};