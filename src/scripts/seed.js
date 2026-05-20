/**
 * 数据库种子数据脚本
 * 创建测试科室和用户
 */
const sequelize = require('../config/database');
const Department = require('../models/Department');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
  try {
    console.log('正在连接数据库...');
    await sequelize.authenticate();
    console.log('数据库连接成功');

    console.log('正在创建种子数据...');

    // 创建科室
    const departments = [
      { name: '院长办公室', code: 'ADMIN', parent_id: null },
      { name: '医务科', code: 'MEDICAL', parent_id: null },
      { name: '护理部', code: 'NURSING', parent_id: null },
      { name: '信息科', code: 'IT', parent_id: null },
      { name: '财务科', code: 'FINANCE', parent_id: null },
      { name: '人事科', code: 'HR', parent_id: null },
      { name: '后勤保障部', code: 'LOGISTICS', parent_id: null },
      { name: '门诊部', code: 'OUTPATIENT', parent_id: null },
      { name: '住院部', code: 'INPATIENT', parent_id: null },
      { name: '药剂科', code: 'PHARMACY', parent_id: null },
    ];

    const createdDepartments = {};
    for (const dept of departments) {
      const [department, created] = await Department.findOrCreate({
        where: { code: dept.code },
        defaults: dept
      });
      createdDepartments[dept.code] = department;
      console.log(`科室 ${dept.name} ${created ? '已创建' : '已存在'}`);
    }

    // 创建测试用户
    const passwordHash = await bcrypt.hash('admin123', 10);

    const users = [
      {
        username: 'admin',
        password_hash: passwordHash,
        real_name: '系统管理员',
        role: 'admin',
        department_id: createdDepartments['ADMIN'].id,
        email: 'admin@hospital.com',
        phone: '13800000001',
        status: 'active'
      },
      {
        username: 'dept_admin',
        password_hash: passwordHash,
        real_name: '科室管理员',
        role: 'department_admin',
        department_id: createdDepartments['IT'].id,
        email: 'dept_admin@hospital.com',
        phone: '13800000002',
        status: 'active'
      },
      {
        username: 'user01',
        password_hash: passwordHash,
        real_name: '测试用户',
        role: 'user',
        department_id: createdDepartments['IT'].id,
        email: 'user01@hospital.com',
        phone: '13800000003',
        status: 'active'
      }
    ];

    for (const user of users) {
      const [createdUser, created] = await User.findOrCreate({
        where: { username: user.username },
        defaults: user
      });
      console.log(`用户 ${user.username} ${created ? '已创建' : '已存在'}`);
    }

    console.log('种子数据创建完成！');
    console.log('\n测试账号:');
    console.log('  admin / admin123 (系统管理员)');
    console.log('  dept_admin / admin123 (科室管理员)');
    console.log('  user01 / admin123 (普通用户)');

    process.exit(0);
  } catch (error) {
    console.error('种子数据创建失败:', error);
    process.exit(1);
  }
}

seedDatabase();