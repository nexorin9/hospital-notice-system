const express = require('express');
const router = express.Router();
const noticeService = require('../services/NoticeService');
const { auth } = require('../middleware/auth');
const { requireRole } = require('../middleware/authorize');
const { validateBody, validateQuery } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/errorHandler');
const { noticeSchemas } = require('../middleware/validate');

/**
 * GET /api/notices
 * 获取通知列表（分页、筛选）
 */
router.get('/', auth, asyncHandler(async (req, res) => {
  const {
    page = 1,
    pageSize = 20,
    status,
    priority,
    category,
    department_id,
    keyword,
    start_date,
    end_date
  } = req.query;

  const result = await noticeService.list({
    page: parseInt(page),
    pageSize: parseInt(pageSize),
    status,
    priority,
    category,
    department_id: department_id ? parseInt(department_id) : undefined,
    keyword,
    start_date,
    end_date
  });

  res.json({
    success: true,
    data: result
  });
}));

/**
 * GET /api/notices/my
 * 获取我的通知（我创建的或与我科室相关的）
 */
router.get('/my', auth, asyncHandler(async (req, res) => {
  const { page = 1, pageSize = 20, status } = req.query;

  const result = await noticeService.getMyNotices(req.user.id, {
    page: parseInt(page),
    pageSize: parseInt(pageSize),
    status
  });

  res.json({
    success: true,
    data: result
  });
}));

/**
 * GET /api/notices/:id
 * 获取通知详情
 */
router.get('/:id', auth, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的通知ID'
    });
  }

  const notice = await noticeService.getById(id);
  res.json({
    success: true,
    data: notice
  });
}));

/**
 * POST /api/notices
 * 创建通知
 */
router.post('/', auth, validateBody(noticeSchemas.create), asyncHandler(async (req, res) => {
  const notice = await noticeService.create({
    ...req.body,
    user_id: req.user.id
  });

  res.status(201).json({
    success: true,
    data: notice,
    message: '通知创建成功'
  });
}));

/**
 * PUT /api/notices/:id
 * 更新通知
 */
router.put('/:id', auth, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的通知ID'
    });
  }

  const notice = await noticeService.update(id, {
    ...req.body,
    user_id: req.user.id
  });

  res.json({
    success: true,
    data: notice,
    message: '通知更新成功'
  });
}));

/**
 * DELETE /api/notices/:id
 * 删除通知
 */
router.delete('/:id', auth, requireRole('admin', 'manager'), asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的通知ID'
    });
  }

  await noticeService.delete(id);
  res.json({
    success: true,
    message: '通知删除成功'
  });
}));

/**
 * PATCH /api/notices/:id/publish
 * 发布通知
 */
router.patch('/:id/publish', auth, requireRole('admin', 'manager'), asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的通知ID'
    });
  }

  const notice = await noticeService.publish(id, req.user.id);
  res.json({
    success: true,
    data: notice,
    message: '通知已发布'
  });
}));

/**
 * PATCH /api/notices/:id/unpublish
 * 取消发布
 */
router.patch('/:id/unpublish', auth, requireRole('admin', 'manager'), asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的通知ID'
    });
  }

  const notice = await noticeService.unpublish(id, req.user.id);
  res.json({
    success: true,
    data: notice,
    message: '通知已取消发布'
  });
}));

/**
 * PATCH /api/notices/:id/archive
 * 归档通知
 */
router.patch('/:id/archive', auth, requireRole('admin', 'manager'), asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的通知ID'
    });
  }

  const notice = await noticeService.archive(id, req.user.id);
  res.json({
    success: true,
    data: notice,
    message: '通知已归档'
  });
}));

/**
 * DELETE /api/notices/:id/attachments/:attachmentId
 * 删除通知附件
 */
router.delete('/:id/attachments/:attachmentId', auth, asyncHandler(async (req, res) => {
  const attachmentId = parseInt(req.params.attachmentId);
  if (isNaN(attachmentId)) {
    return res.status(400).json({
      success: false,
      message: '无效的附件ID'
    });
  }

  await noticeService.deleteAttachment(attachmentId);
  res.json({
    success: true,
    message: '附件删除成功'
  });
}));

module.exports = router;