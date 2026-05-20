const { Notice, NoticeAttachment, User, Department, sequelize } = require('../models');
const { Op } = require('sequelize');

class NoticeService {
  /**
   * 创建通知
   */
  async create(noticeData) {
    const {
      title,
      content,
      department_id,
      priority,
      category,
      tags,
      attachments
    } = noticeData;

    const transaction = await sequelize.transaction();

    try {
      const notice = await Notice.create(
        {
          title,
          content,
          department_id,
          priority: priority || 'normal',
          status: 'draft',
          category,
          tags,
          created_by: noticeData.user_id
        },
        { transaction }
      );

      // 处理附件
      if (attachments && attachments.length > 0) {
        for (const attachment of attachments) {
          await NoticeAttachment.create(
            {
              notice_id: notice.id,
              filename: attachment.filename,
              original_name: attachment.original_name,
              filepath: attachment.filepath,
              size: attachment.size,
              mime_type: attachment.mime_type,
              uploaded_by: noticeData.user_id
            },
            { transaction }
          );
        }
      }

      await transaction.commit();
      return this.getById(notice.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 获取通知列表
   */
  async list(params = {}) {
    const {
      page = 1,
      pageSize = 10,
      status,
      priority,
      category,
      department_id,
      keyword,
      start_date,
      end_date
    } = params;

    const offset = (page - 1) * pageSize;
    const where = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (category) where.category = category;
    if (department_id) where.department_id = department_id;

    if (start_date || end_date) {
      where.published_at = {};
      if (start_date) where.published_at[Op.gte] = new Date(start_date);
      if (end_date) where.published_at[Op.lte] = new Date(end_date);
    }

    if (keyword) {
      where[Op.or] = [
        { title: { [Op.like]: `%${keyword}%` } },
        { content: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await Notice.findAndCountAll({
      where,
      include: [
        { model: Department, as: 'department', attributes: ['id', 'name', 'code'] },
        { model: User, as: 'creator', attributes: ['id', 'username', 'real_name'] }
      ],
      offset,
      limit: pageSize,
      order: [['published_at', 'DESC'], ['created_at', 'DESC']]
    });

    const list = await Promise.all(
      rows.map(async notice => {
        const noticeJson = notice.toJSON ? notice.toJSON() : notice;
        // 获取附件数量
        const attachmentCount = await NoticeAttachment.count({
          where: { notice_id: notice.id }
        });
        noticeJson.attachment_count = attachmentCount;
        return noticeJson;
      })
    );

    return {
      total: count,
      list,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    };
  }

  /**
   * 获取通知详情
   */
  async getById(id) {
    const notice = await Notice.findByPk(id, {
      include: [
        { model: Department, as: 'department', attributes: ['id', 'name', 'code'] },
        { model: User, as: 'creator', attributes: ['id', 'username', 'real_name'] },
        { model: NoticeAttachment, as: 'attachments' }
      ]
    });

    if (!notice) {
      throw new Error('通知不存在');
    }

    // 增加浏览次数
    await notice.increment('view_count');

    return notice;
  }

  /**
   * 更新通知
   */
  async update(id, updateData) {
    const notice = await Notice.findByPk(id);
    if (!notice) {
      throw new Error('通知不存在');
    }

    if (notice.status === 'published') {
      throw new Error('已发布的通知无法直接修改');
    }

    const transaction = await sequelize.transaction();

    try {
      await notice.update(
        {
          title: updateData.title,
          content: updateData.content,
          department_id: updateData.department_id,
          priority: updateData.priority,
          category: updateData.category,
          tags: updateData.tags,
          updated_by: updateData.user_id
        },
        { transaction }
      );

      // 处理新附件
      if (updateData.attachments && updateData.attachments.length > 0) {
        for (const attachment of updateData.attachments) {
          await NoticeAttachment.create(
            {
              notice_id: notice.id,
              filename: attachment.filename,
              original_name: attachment.original_name,
              filepath: attachment.filepath,
              size: attachment.size,
              mime_type: attachment.mime_type,
              uploaded_by: updateData.user_id
            },
            { transaction }
          );
        }
      }

      await transaction.commit();
      return this.getById(notice.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 删除通知
   */
  async delete(id) {
    const notice = await Notice.findByPk(id);
    if (!notice) {
      throw new Error('通知不存在');
    }

    // 删除附件文件
    const attachments = await NoticeAttachment.findAll({ where: { notice_id: id } });
    // 这里可以添加删除文件的逻辑

    // 删除附件记录
    await NoticeAttachment.destroy({ where: { notice_id: id } });

    // 删除通知
    await notice.destroy();
    return true;
  }

  /**
   * 发布通知
   */
  async publish(id, userId) {
    const notice = await Notice.findByPk(id);
    if (!notice) {
      throw new Error('通知不存在');
    }

    if (notice.status === 'published') {
      throw new Error('通知已经发布');
    }

    await notice.update({
      status: 'published',
      published_at: new Date(),
      updated_by: userId
    });

    return this.getById(id);
  }

  /**
   * 取消发布
   */
  async unpublish(id, userId) {
    const notice = await Notice.findByPk(id);
    if (!notice) {
      throw new Error('通知不存在');
    }

    if (notice.status !== 'published') {
      throw new Error('通知未发布');
    }

    await notice.update({
      status: 'draft',
      archived_at: new Date(),
      updated_by: userId
    });

    return this.getById(id);
  }

  /**
   * 归档通知
   */
  async archive(id, userId) {
    const notice = await Notice.findByPk(id);
    if (!notice) {
      throw new Error('通知不存在');
    }

    await notice.update({
      status: 'archived',
      archived_at: new Date(),
      updated_by: userId
    });

    return this.getById(id);
  }

  /**
   * 获取我的通知（我创建的或与我科室相关的）
   */
  async getMyNotices(userId, params = {}) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('用户不存在');
    }

    const { page = 1, pageSize = 10, status } = params;
    const offset = (page - 1) * pageSize;

    const where = {
      [Op.or]: [
        { created_by: userId },
        { department_id: user.department_id }
      ]
    };

    if (status) where.status = status;

    const { count, rows } = await Notice.findAndCountAll({
      where,
      include: [
        { model: Department, as: 'department', attributes: ['id', 'name', 'code'] },
        { model: NoticeAttachment, as: 'attachments' }
      ],
      offset,
      limit: pageSize,
      order: [['published_at', 'DESC'], ['created_at', 'DESC']]
    });

    return {
      total: count,
      list: rows,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    };
  }

  /**
   * 删除通知附件
   */
  async deleteAttachment(attachmentId) {
    const attachment = await NoticeAttachment.findByPk(attachmentId);
    if (!attachment) {
      throw new Error('附件不存在');
    }

    await attachment.destroy();
    return true;
  }
}

module.exports = new NoticeService();