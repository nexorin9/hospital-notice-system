/**
 * 数据库初始化脚本
 * 创建表结构
 */
const sequelize = require('../config/database');
const Department = require('../models/Department');
const User = require('../models/User');
const Notice = require('../models/Notice');
const NoticeAttachment = require('../models/NoticeAttachment');

async function initDatabase() {
  try {
    console.log('正在连接数据库...');
    await sequelize.authenticate();
    console.log('数据库连接成功');

    console.log('正在创建表结构...');

    // 强制同步（创建表）
    await Department.sync({ force: true });
    console.log('Department 表已创建');

    await User.sync({ force: true });
    console.log('User 表已创建');

    await Notice.sync({ force: true });
    console.log('Notice 表已创建');

    await NoticeAttachment.sync({ force: true });
    console.log('NoticeAttachment 表已创建');

    // 设置外键关联
    await User.sync({ force: false });
    await Notice.sync({ force: false });

    console.log('数据库初始化完成！');
    process.exit(0);
  } catch (error) {
    console.error('数据库初始化失败:', error);
    process.exit(1);
  }
}

initDatabase();