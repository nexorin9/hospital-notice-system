const { Department, User } = require('../models');
const { Op } = require('sequelize');

class DepartmentService {
  /**
   * 创建科室
   */
  async create(departmentData) {
    const { name, code, parent_id, description, sort_order } = departmentData;

    // 检查科室编码是否已存在
    const existing = await Department.findOne({ where: { code } });
    if (existing) {
      throw new Error('科室编码已存在');
    }

    // 检查父科室是否存在
    if (parent_id) {
      const parent = await Department.findByPk(parent_id);
      if (!parent) {
        throw new Error('父科室不存在');
      }
    }

    const department = await Department.create({
      name,
      code,
      parent_id: parent_id || null,
      description,
      sort_order: sort_order || 0,
      status: 'active'
    });

    return department;
  }

  /**
   * 获取科室列表
   */
  async list(params = {}) {
    const { page = 1, pageSize = 50, status, keyword, parent_id } = params;
    const offset = (page - 1) * pageSize;

    const where = {};
    if (status) where.status = status;
    if (parent_id !== undefined) where.parent_id = parent_id;
    if (keyword) {
      where[Op.or] = [
        { name: { [Op.like]: `%${keyword}%` } },
        { code: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await Department.findAndCountAll({
      where,
      offset,
      limit: pageSize,
      order: [['sort_order', 'ASC'], ['created_at', 'DESC']]
    });

    return {
      total: count,
      list: rows,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    };
  }

  /**
   * 获取科室树形结构
   */
  async getTree() {
    const departments = await Department.findAll({
      where: { status: 'active' },
      order: [['sort_order', 'ASC'], ['created_at', 'DESC']]
    });

    return this.buildTree(departments);
  }

  /**
   * 构建树形结构
   */
  buildTree(departments, parentId = null) {
    const tree = [];
    departments.forEach(dept => {
      if (dept.parent_id === parentId) {
        const children = this.buildTree(departments, dept.id);
        const node = dept.toJSON();
        if (children.length > 0) {
          node.children = children;
        }
        tree.push(node);
      }
    });
    return tree;
  }

  /**
   * 获取科室详情
   */
  async getById(id) {
    const department = await Department.findByPk(id, {
      include: [
        { model: Department, as: 'parent' },
        { model: User, as: 'users' }
      ]
    });

    if (!department) {
      throw new Error('科室不存在');
    }

    return department;
  }

  /**
   * 更新科室
   */
  async update(id, updateData) {
    const department = await Department.findByPk(id);
    if (!department) {
      throw new Error('科室不存在');
    }

    // 如果要更新编码
    if (updateData.code && updateData.code !== department.code) {
      const existing = await Department.findOne({ where: { code: updateData.code } });
      if (existing) {
        throw new Error('科室编码已存在');
      }
    }

    // 如果要更新父科室
    if (updateData.parent_id !== undefined) {
      if (updateData.parent_id === id) {
        throw new Error('不能将自己设为父科室');
      }
      if (updateData.parent_id) {
        const parent = await Department.findByPk(updateData.parent_id);
        if (!parent) {
          throw new Error('父科室不存在');
        }
        // 检查循环引用
        const isCircular = await this.checkCircularReference(id, updateData.parent_id);
        if (isCircular) {
          throw new Error('不能创建循环引用');
        }
      }
    }

    await department.update(updateData);
    return department;
  }

  /**
   * 检查循环引用
   */
  async checkCircularReference(id, newParentId) {
    let currentId = newParentId;
    while (currentId) {
      if (currentId === id) {
        return true;
      }
      const parent = await Department.findByPk(currentId);
      currentId = parent ? parent.parent_id : null;
    }
    return false;
  }

  /**
   * 删除科室
   */
  async delete(id) {
    const department = await Department.findByPk(id);
    if (!department) {
      throw new Error('科室不存在');
    }

    // 检查是否有子科室
    const children = await Department.findAll({ where: { parent_id: id } });
    if (children.length > 0) {
      throw new Error('该科室下存在子科室，无法删除');
    }

    // 检查是否有用户
    const users = await User.findAll({ where: { department_id: id } });
    if (users.length > 0) {
      throw new Error('该科室下存在用户，无法删除');
    }

    await department.update({ status: 'inactive' });
    return true;
  }

  /**
   * 获取所有活跃科室（用于下拉选项）
   */
  async getActiveDepartments() {
    return await Department.findAll({
      where: { status: 'active' },
      order: [['sort_order', 'ASC'], ['name', 'ASC']]
    });
  }
}

module.exports = new DepartmentService();