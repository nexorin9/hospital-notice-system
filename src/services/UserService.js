const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Department } = require('../models');

class UserService {
  /**
   * 用户注册
   */
  async register(userData) {
    const { username, password, real_name, email, phone, department_id, role } = userData;

    // 检查用户名是否已存在
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      throw new Error('用户名已存在');
    }

    // 检查科室是否存在
    if (department_id) {
      const department = await Department.findByPk(department_id);
      if (!department) {
        throw new Error('科室不存在');
      }
    }

    // 加密密码
    const password_hash = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await User.create({
      username,
      password_hash,
      real_name,
      email,
      phone,
      department_id,
      role: role || 'user',
      status: 'active'
    });

    return this.sanitizeUser(user);
  }

  /**
   * 用户登录
   */
  async login(username, password) {
    const user = await User.findOne({
      where: { username, status: 'active' },
      include: [{ model: Department, as: 'department' }]
    });

    if (!user) {
      throw new Error('用户名或密码错误');
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      throw new Error('用户名或密码错误');
    }

    // 更新最后登录时间
    await user.update({ last_login_at: new Date() });

    // 生成 Token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
        department_id: user.department_id
      },
      process.env.JWT_SECRET || 'hospital-notice-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return {
      token,
      user: this.sanitizeUser(user)
    };
  }

  /**
   * 获取当前用户信息
   */
  async getCurrentUser(userId) {
    const user = await User.findByPk(userId, {
      include: [{ model: Department, as: 'department' }]
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    return this.sanitizeUser(user);
  }

  /**
   * 获取用户列表
   */
  async listUsers(params = {}) {
    const { page = 1, pageSize = 10, role, department_id, status, keyword } = params;
    const offset = (page - 1) * pageSize;

    const where = {};
    if (role) where.role = role;
    if (department_id) where.department_id = department_id;
    if (status) where.status = status;
    if (keyword) {
      where[Op.or] = [
        { username: { [Op.like]: `%${keyword}%` } },
        { real_name: { [Op.like]: `%${keyword}%` } },
        { email: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      include: [{ model: Department, as: 'department' }],
      offset,
      limit: pageSize,
      order: [['created_at', 'DESC']]
    });

    return {
      total: count,
      list: rows.map(user => this.sanitizeUser(user)),
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    };
  }

  /**
   * 获取用户详情
   */
  async getUserById(id) {
    const user = await User.findByPk(id, {
      include: [{ model: Department, as: 'department' }]
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    return this.sanitizeUser(user);
  }

  /**
   * 更新用户
   */
  async updateUser(id, updateData) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('用户不存在');
    }

    // 如果要更新科室
    if (updateData.department_id) {
      const department = await Department.findByPk(updateData.department_id);
      if (!department) {
        throw new Error('科室不存在');
      }
    }

    // 如果要更新密码
    if (updateData.password) {
      updateData.password_hash = await bcrypt.hash(updateData.password, 10);
      delete updateData.password;
    }

    await user.update(updateData);
    return this.sanitizeUser(user);
  }

  /**
   * 删除用户（软删除）
   */
  async deleteUser(id) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('用户不存在');
    }

    await user.update({ status: 'deleted' });
    return true;
  }

  /**
   * 修改密码
   */
  async changePassword(userId, oldPassword, newPassword) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('用户不存在');
    }

    const isValid = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isValid) {
      throw new Error('原密码错误');
    }

    const password_hash = await bcrypt.hash(newPassword, 10);
    await user.update({ password_hash });
    return true;
  }

  /**
   * 重置密码（管理员）
   */
  async resetPassword(id, newPassword) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('用户不存在');
    }

    const password_hash = await bcrypt.hash(newPassword, 10);
    await user.update({ password_hash });
    return true;
  }

  /**
   * 去除敏感信息的用户对象
   */
  sanitizeUser(user) {
    if (!user) return null;
    const userJson = user.toJSON ? user.toJSON() : user;
    delete userJson.password_hash;
    return userJson;
  }
}

module.exports = new UserService();