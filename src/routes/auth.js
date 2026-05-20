const express = require('express');
const router = express.Router();
const userService = require('../services/UserService');
const { auth } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/errorHandler');

// 验证规则
const loginSchema = {
  body: {
    username: { type: 'string', required: true, min: 2, max: 50 },
    password: { type: 'string', required: true, min: 6, max: 100 }
  }
};

const registerSchema = {
  body: {
    username: { type: 'string', required: true, min: 2, max: 50, pattern: /^[a-zA-Z0-9_]+$/ },
    password: { type: 'string', required: true, min: 6, max: 100 },
    real_name: { type: 'string', required: true, min: 1, max: 100 },
    email: { type: 'string', required: false, max: 100 },
    phone: { type: 'string', required: false, max: 20 },
    department_id: { type: 'number', required: false },
    role: { type: 'string', required: false, enum: ['admin', 'editor', 'user'] }
  }
};

/**
 * POST /api/auth/login
 * 用户登录
 */
router.post('/login', asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: '用户名和密码不能为空'
    });
  }
  const result = await userService.login(username, password);
  res.json({
    success: true,
    data: result
  });
}));

/**
 * POST /api/auth/register
 * 用户注册
 */
router.post('/register', asyncHandler(async (req, res) => {
  const { username, password, real_name, email, phone, department_id, role } = req.body;
  if (!username || !password || !real_name) {
    return res.status(400).json({
      success: false,
      message: '用户名、密码和真实姓名不能为空'
    });
  }
  const result = await userService.register({ username, password, real_name, email, phone, department_id, role });
  res.status(201).json({
    success: true,
    data: result,
    message: '注册成功'
  });
}));

/**
 * POST /api/auth/refresh
 * 刷新 Token
 */
router.post('/refresh', asyncHandler(async (req, res) => {
  res.status(501).json({
    success: false,
    message: '请重新登录以获取新令牌'
  });
}));

/**
 * GET /api/auth/me
 * 获取当前用户信息
 */
router.get('/me', auth, asyncHandler(async (req, res) => {
  const user = await userService.getCurrentUser(req.user.id);
  res.json({
    success: true,
    data: user
  });
}));

/**
 * PUT /api/auth/password
 * 修改当前用户密码
 */
router.put('/password', auth, asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: '原密码和新密码不能为空'
    });
  }
  await userService.changePassword(req.user.id, oldPassword, newPassword);
  res.json({
    success: true,
    message: '密码修改成功'
  });
}));

module.exports = router;