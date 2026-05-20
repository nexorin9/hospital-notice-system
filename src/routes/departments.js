const express = require('express');
const router = express.Router();
const departmentService = require('../services/DepartmentService');
const { auth } = require('../middleware/auth');
const { requireRole } = require('../middleware/authorize');
const { validateBody } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/errorHandler');
const { departmentSchemas } = require('../middleware/validate');

/**
 * GET /api/departments
 * 获取科室列表
 */
router.get('/', auth, asyncHandler(async (req, res) => {
  const { page = 1, pageSize = 50, status, keyword, parent_id } = req.query;
  const result = await departmentService.list({
    page: parseInt(page),
    pageSize: parseInt(pageSize),
    status,
    keyword,
    parent_id: parent_id ? parseInt(parent_id) : undefined
  });
  res.json({
    success: true,
    data: result
  });
}));

/**
 * GET /api/departments/tree
 * 获取科室树形结构
 */
router.get('/tree', auth, asyncHandler(async (req, res) => {
  const tree = await departmentService.getTree();
  res.json({
    success: true,
    data: tree
  });
}));

/**
 * GET /api/departments/active
 * 获取所有活跃科室（用于下拉选项）
 */
router.get('/active', auth, asyncHandler(async (req, res) => {
  const departments = await departmentService.getActiveDepartments();
  res.json({
    success: true,
    data: departments
  });
}));

/**
 * GET /api/departments/:id
 * 获取科室详情
 */
router.get('/:id', auth, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的科室ID'
    });
  }
  const department = await departmentService.getById(id);
  res.json({
    success: true,
    data: department
  });
}));

/**
 * POST /api/departments
 * 创建科室
 */
router.post('/', auth, requireRole('admin'), validateBody(departmentSchemas.create), asyncHandler(async (req, res) => {
  const { name, code, parent_id, description, sort_order } = req.body;
  const department = await departmentService.create({
    name,
    code,
    parent_id: parent_id || null,
    description,
    sort_order
  });
  res.status(201).json({
    success: true,
    data: department,
    message: '科室创建成功'
  });
}));

/**
 * PUT /api/departments/:id
 * 更新科室
 */
router.put('/:id', auth, requireRole('admin'), validateBody(departmentSchemas.update), asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的科室ID'
    });
  }
  const { name, code, parent_id, description, sort_order, status } = req.body;
  const department = await departmentService.update(id, {
    name,
    code,
    parent_id,
    description,
    sort_order,
    status
  });
  res.json({
    success: true,
    data: department,
    message: '科室更新成功'
  });
}));

/**
 * DELETE /api/departments/:id
 * 删除科室（软删除）
 */
router.delete('/:id', auth, requireRole('admin'), asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的科室ID'
    });
  }
  await departmentService.delete(id);
  res.json({
    success: true,
    message: '科室删除成功'
  });
}));

module.exports = router;