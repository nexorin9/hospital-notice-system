/**
 * 角色权限检查中间件
 *
 * 角色层级：
 * - admin: 超级管理员，拥有所有权限
 * - manager: 科室管理员，管理本部门通知
 * - user: 普通用户，只能查看通知
 */

// 角色权限映射
const rolePermissions = {
  admin: {
    canManageUsers: true,
    canManageDepartments: true,
    canManageAllNotices: true,
    canPublishNotices: true,
    canDeleteNotices: true,
    canViewAllDepartments: true
  },
  manager: {
    canManageUsers: false,
    canManageDepartments: false,
    canManageAllNotices: false,
    canPublishNotices: true,
    canDeleteNotices: false,
    canViewAllDepartments: false
  },
  user: {
    canManageUsers: false,
    canManageDepartments: false,
    canManageAllNotices: false,
    canPublishNotices: false,
    canDeleteNotices: false,
    canViewAllDepartments: false
  }
};

/**
 * 角色检查中间件
 * @param {...string} allowedRoles - 允许访问的角色
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未认证'
      });
    }

    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: '权限不足'
      });
    }

    next();
  };
};

/**
 * 权限检查中间件
 * @param {string} permission - 需要的权限名称
 */
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未认证'
      });
    }

    const userRole = req.user.role;
    const permissions = rolePermissions[userRole];

    if (!permissions || !permissions[permission]) {
      return res.status(403).json({
        success: false,
        message: '权限不足'
      });
    }

    next();
  };
};

/**
 * 检查是否为本科室的通知
 */
const isNoticeOwner = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: '未认证'
    });
  }

  // admin 可以操作所有通知
  if (req.user.role === 'admin') {
    return next();
  }

  // 通过 req.params.id 或 req.body.notice_id 获取通知 ID
  const noticeId = req.params.id || req.params.noticeId || req.body.notice_id;

  if (!noticeId) {
    // 如果没有通知 ID，可能是创建新通知，放行
    return next();
  }

  // 将通知 ID 传递给后续中间件/控制器进行验证
  req.noticeId = noticeId;
  next();
};

/**
 * 部门数据访问权限检查
 * 确保用户只能访问本部门的数据
 */
const departmentAccess = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: '未认证'
    });
  }

  const userDepartmentId = req.user.department_id;
  const requestedDepartmentId = req.params.departmentId || req.params.department_id || req.body.department_id;

  // admin 可以访问所有部门
  if (req.user.role === 'admin') {
    return next();
  }

  // manager 和 user 只能访问本部门
  if (requestedDepartmentId && requestedDepartmentId !== userDepartmentId) {
    return res.status(403).json({
      success: false,
      message: '无权访问其他部门的数据'
    });
  }

  // 将用户部门 ID 注入到请求中供后续使用
  req.userDepartmentId = userDepartmentId;
  next();
};

module.exports = {
  requireRole,
  requirePermission,
  isNoticeOwner,
  departmentAccess,
  rolePermissions
};