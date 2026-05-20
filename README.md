# 医院通知公告管理系统

用于医院内部通知公告的发布、管理、分类和推送的系统，支持多科室、多层级权限管理。

## 功能特性

- 多科室通知发布与管理
- 通知优先级（普通/重要/紧急）和状态管理
- 多层级权限控制（管理员/科室主任/普通用户）
- 通知附件上传与下载
- 通知搜索与筛选
- 用户认证与 Token 管理

## 技术栈

- **后端**：Node.js + Express + Sequelize + PostgreSQL
- **前端**：React + Ant Design + Axios
- **认证**：JWT + bcryptjs

## 快速开始

### 后端启动

```bash
cd hospital-notice-system
npm install
npm run dev
```

### 前端启动

```bash
cd frontend
npm install
npm start
```

## 项目结构

```
hospital-notice-system/
├── src/                  # 后端源码
│   ├── config/          # 配置文件
│   ├── models/           # 数据模型
│   ├── controllers/      # 控制器
│   ├── routes/           # 路由
│   ├── middleware/      # 中间件
│   ├── services/        # 服务层
│   └── utils/           # 工具函数
├── frontend/            # 前端源码
├── data/                 # 数据存储
├── logs/                 # 日志目录
└── scripts/             # 脚本
```

## API 文档

### 认证接口

- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/refresh` - 刷新 Token
- `GET /api/auth/me` - 获取当前用户信息

### 科室接口

- `GET /api/departments` - 获取科室列表
- `GET /api/departments/:id` - 获取科室详情
- `POST /api/departments` - 创建科室
- `PUT /api/departments/:id` - 更新科室
- `DELETE /api/departments/:id` - 删除科室

### 通知接口

- `GET /api/notices` - 获取通知列表（分页、筛选）
- `GET /api/notices/:id` - 获取通知详情
- `POST /api/notices` - 创建通知
- `PUT /api/notices/:id` - 更新通知
- `DELETE /api/notices/:id` - 删除通知
- `PATCH /api/notices/:id/publish` - 发布通知
- `PATCH /api/notices/:id/unpublish` - 取消发布

### 附件接口

- `POST /api/attachments/upload` - 上传附件
- `GET /api/attachments/:id/download` - 下载附件
- `DELETE /api/attachments/:id` - 删除附件

## 环境变量

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hospital_notice
DB_USER=postgres
DB_PASS=password
JWT_SECRET=your-secret-key
PORT=3000
```

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |