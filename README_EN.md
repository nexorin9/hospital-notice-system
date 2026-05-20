# Hospital Notice Management System

A system for publishing, managing, categorizing, and推送 hospital internal notices and announcements, supporting multi-department and multi-level permission management.

## Features

- Multi-department notice publishing and management
- Notice priority (normal/important/urgent) and status management
- Multi-level permission control (admin/department head/regular user)
- Notice attachment upload and download
- Notice search and filtering
- User authentication and token management

## Tech Stack

- **Backend**: Node.js + Express + Sequelize + PostgreSQL
- **Frontend**: React + Ant Design + Axios
- **Authentication**: JWT + bcryptjs

## Quick Start

### Start Backend

```bash
cd hospital-notice-system
npm install
npm run dev
```

### Start Frontend

```bash
cd frontend
npm install
npm start
```

## Project Structure

```
hospital-notice-system/
├── src/                  # Backend source code
│   ├── config/          # Configuration files
│   ├── models/           # Data models
│   ├── controllers/      # Controllers
│   ├── routes/           # Routes
│   ├── middleware/      # Middleware
│   ├── services/        # Service layer
│   └── utils/           # Utility functions
├── frontend/            # Frontend source code
├── data/                 # Data storage
├── logs/                 # Log directory
└── scripts/             # Scripts
```

## API Documentation

### Authentication Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Get current user info

### Department Endpoints

- `GET /api/departments` - Get department list
- `GET /api/departments/:id` - Get department details
- `POST /api/departments` - Create department
- `PUT /api/departments/:id` - Update department
- `DELETE /api/departments/:id` - Delete department

### Notice Endpoints

- `GET /api/notices` - Get notice list (pagination, filtering)
- `GET /api/notices/:id` - Get notice details
- `POST /api/notices` - Create notice
- `PUT /api/notices/:id` - Update notice
- `DELETE /api/notices/:id` - Delete notice
- `PATCH /api/notices/:id/publish` - Publish notice
- `PATCH /api/notices/:id/unpublish` - Unpublish notice

### Attachment Endpoints

- `POST /api/attachments/upload` - Upload attachment
- `GET /api/attachments/:id/download` - Download attachment
- `DELETE /api/attachments/:id` - Delete attachment

## Environment Variables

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

## Support the Author

If you find this project helpful, feel free to buy me a coffee! ☕

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| Chain | Address |
|-------|---------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
