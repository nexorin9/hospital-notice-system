const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const attachmentService = require('../services/AttachmentService');
const { auth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'uploads');
    // Ensure directory exists
    const fs = require('fs');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  // Allow common file types
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'application/zip',
    'application/x-rar-compressed'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的文件类型'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

/**
 * POST /api/attachments/upload
 * 上传附件
 */
router.post('/upload', auth, upload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: '请选择要上传的文件'
    });
  }

  const attachment = await attachmentService.upload(req.file, req.user.id);

  res.status(201).json({
    success: true,
    data: {
      id: attachment.id,
      filename: attachment.original_name,
      size: attachment.size,
      mime_type: attachment.mime_type,
      url: `/api/attachments/${attachment.id}/download`
    },
    message: '文件上传成功'
  });
}));

/**
 * POST /api/attachments/upload-multiple
 * 批量上传附件
 */
router.post('/upload-multiple', auth, upload.array('files', 10), asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      success: false,
      message: '请选择要上传的文件'
    });
  }

  const attachments = await attachmentService.uploadMultiple(req.files, req.user.id);

  res.status(201).json({
    success: true,
    data: attachments.map(a => ({
      id: a.id,
      filename: a.original_name,
      size: a.size,
      mime_type: a.mime_type,
      url: `/api/attachments/${a.id}/download`
    })),
    message: `成功上传 ${attachments.length} 个文件`
  });
}));

/**
 * GET /api/attachments/:id/download
 * 下载附件
 */
router.get('/:id/download', auth, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的附件ID'
    });
  }

  const fileInfo = await attachmentService.getDownloadPath(id);

  res.download(fileInfo.filepath, fileInfo.filename);
}));

/**
 * GET /api/attachments/:id
 * 获取附件详情
 */
router.get('/:id', auth, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的附件ID'
    });
  }

  const attachment = await attachmentService.getById(id);

  res.json({
    success: true,
    data: attachment
  });
}));

/**
 * DELETE /api/attachments/:id
 * 删除附件
 */
router.delete('/:id', auth, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的附件ID'
    });
  }

  await attachmentService.delete(id);

  res.json({
    success: true,
    message: '附件删除成功'
  });
}));

/**
 * POST /api/attachments/:id/attach-to-notice
 * 关联附件到通知
 */
router.post('/:id/attach-to-notice', auth, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: '无效的附件ID'
    });
  }

  const { notice_id } = req.body;
  if (!notice_id) {
    return res.status(400).json({
      success: false,
      message: '通知ID不能为空'
    });
  }

  await attachmentService.attachToNotice([id], notice_id);

  res.json({
    success: true,
    message: '附件关联成功'
  });
}));

/**
 * GET /api/attachments/notice/:noticeId
 * 获取通知的所有附件
 */
router.get('/notice/:noticeId', auth, asyncHandler(async (req, res) => {
  const noticeId = parseInt(req.params.noticeId);
  if (isNaN(noticeId)) {
    return res.status(400).json({
      success: false,
      message: '无效的通知ID'
    });
  }

  const attachments = await attachmentService.getByNoticeId(noticeId);

  res.json({
    success: true,
    data: attachments
  });
}));

module.exports = router;