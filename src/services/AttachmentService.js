const path = require('path');
const fs = require('fs');
const { NoticeAttachment } = require('../models');

class AttachmentService {
  /**
   * 上传附件
   */
  async upload(file, userId) {
    const { originalname, filename, mimetype, size } = file;

    const attachment = await NoticeAttachment.create({
      filename: filename,
      original_name: originalname,
      filepath: path.join('uploads', filename),
      size: size,
      mime_type: mimetype,
      uploaded_by: userId
    });

    return attachment;
  }

  /**
   * 批量上传附件
   */
  async uploadMultiple(files, userId) {
    if (!files || files.length === 0) {
      return [];
    }

    const attachments = await Promise.all(
      files.map(async file => {
        return await this.upload(file, userId);
      })
    );

    return attachments;
  }

  /**
   * 关联附件到通知
   */
  async attachToNotice(attachmentIds, noticeId) {
    await NoticeAttachment.update(
      { notice_id: noticeId },
      { where: { id: attachmentIds } }
    );
  }

  /**
   * 获取通知的所有附件
   */
  async getByNoticeId(noticeId) {
    return await NoticeAttachment.findAll({
      where: { notice_id: noticeId },
      order: [['created_at', 'ASC']]
    });
  }

  /**
   * 获取附件详情
   */
  async getById(id) {
    const attachment = await NoticeAttachment.findByPk(id);
    if (!attachment) {
      throw new Error('附件不存在');
    }
    return attachment;
  }

  /**
   * 删除附件
   */
  async delete(id) {
    const attachment = await NoticeAttachment.findByPk(id);
    if (!attachment) {
      throw new Error('附件不存在');
    }

    // 删除物理文件
    try {
      const filepath = path.join(process.cwd(), attachment.filepath);
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
    } catch (err) {
      console.error('删除文件失败:', err);
    }

    await attachment.destroy();
    return true;
  }

  /**
   * 下载附件（获取文件路径）
   */
  async getDownloadPath(id) {
    const attachment = await NoticeAttachment.findByPk(id);
    if (!attachment) {
      throw new Error('附件不存在');
    }

    const filepath = path.join(process.cwd(), attachment.filepath);
    if (!fs.existsSync(filepath)) {
      throw new Error('文件不存在');
    }

    return {
      filepath,
      filename: attachment.original_name,
      mime_type: attachment.mime_type
    };
  }
}

module.exports = new AttachmentService();