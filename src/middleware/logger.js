const morgan = require('morgan');
const path = require('path');
const fs = require('fs');

// 确保日志目录存在
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// 日志文件路径
const accessLogPath = path.join(logsDir, 'access.log');
const errorLogPath = path.join(logsDir, 'error.log');

// 创建写入流
const accessLogStream = fs.createWriteStream(accessLogPath, {
  flags: 'a',
  encoding: 'utf8'
});

const errorLogStream = fs.createWriteStream(errorLogPath, {
  flags: 'a',
  encoding: 'utf8'
});

/**
 * 自定义 token 格式
 */

// 请求 ID
morgan.token('id', (req) => req.id || '-');

// 用户名
morgan.token('user', (req) => {
  return req.user ? req.user.username : '-';
});

// 请求体（敏感信息过滤）
morgan.token('body', (req) => {
  if (req.body && Object.keys(req.body).length > 0) {
    const sanitized = { ...req.body };
    // 过滤敏感字段
    const sensitiveFields = ['password', 'password_hash', 'token', 'secret', 'authorization'];
    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = '***';
      }
    });
    return JSON.stringify(sanitized);
  }
  return '-';
});

// 响应时间（毫秒）
morgan.token('response-time', (req, res) => {
  if (!res._startAt || !res._startTime) {
    return '-';
  }
  const ms = (res._startAt[0] - res._startTime[0]) * 1e3 +
    (res._startAt[1] - res._startTime[1]) * 1e-6;
  return ms.toFixed(3);
});

// 自定义日志格式
const logFormat = ':id :method :url :status :response-time ms - :res[content-length] [:user] :body';

/**
 * 开发环境日志格式
 */
const devLogFormat = ':method :url :status :response-time ms - :res[content-length]';

/**
 * 请求日志中间件
 */
const requestLogger = morgan(logFormat, {
  stream: accessLogStream,
  skip: (req, res) => {
    // 跳过健康检查请求的日志
    return req.path === '/health' || req.path === '/api/health';
  }
});

/**
 * 开发环境日志中间件（输出到控制台）
 */
const devLogger = morgan(devLogFormat, {
  stream: process.stdout
});

/**
 * 错误日志记录器
 * 专门记录错误日志
 */
const errorLogger = (err, req, res, next) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    user: req.user ? req.user.username : '-',
    error: {
      message: err.message,
      stack: err.stack,
      name: err.name
    }
  };

  errorLogStream.write(JSON.stringify(errorLog) + '\n');
  next(err);
};

/**
 * 请求 ID 生成中间件
 */
const requestId = (req, res, next) => {
  const id = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  req.id = id;
  res.setHeader('X-Request-Id', id);
  next();
};

module.exports = {
  requestLogger,
  devLogger,
  errorLogger,
  requestId,
  accessLogPath,
  errorLogPath
};