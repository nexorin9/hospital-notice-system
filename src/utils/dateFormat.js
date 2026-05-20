/**
 * 日期格式化工具
 */

const moment = require('moment');

/**
 * 格式化日期为 YYYY-MM-DD HH:mm:ss
 * @param {Date|string|number} date - 日期
 * @returns {string} 格式化后的日期字符串
 */
const formatDateTime = (date) => {
  if (!date) return null;
  return moment(date).format('YYYY-MM-DD HH:mm:ss');
};

/**
 * 格式化日期为 YYYY-MM-DD
 * @param {Date|string|number} date - 日期
 * @returns {string} 格式化后的日期字符串
 */
const formatDate = (date) => {
  if (!date) return null;
  return moment(date).format('YYYY-MM-DD');
};

/**
 * 格式化时间为 HH:mm:ss
 * @param {Date|string|number} date - 日期
 * @returns {string} 格式化后的时间字符串
 */
const formatTime = (date) => {
  if (!date) return null;
  return moment(date).format('HH:mm:ss');
};

/**
 * 格式化日期为中文友好格式
 * @param {Date|string|number} date - 日期
 * @returns {string} 格式化后的日期字符串
 */
const formatDateCN = (date) => {
  if (!date) return null;
  return moment(date).format('YYYY年MM月DD日 HH:mm:ss');
};

/**
 * 解析日期字符串
 * @param {string} dateString - 日期字符串
 * @returns {Date} 日期对象
 */
const parseDate = (dateString) => {
  return moment(dateString).toDate();
};

/**
 * 获取相对时间描述
 * @param {Date|string|number} date - 日期
 * @returns {string} 相对时间描述
 */
const fromNow = (date) => {
  if (!date) return '';
  return moment(date).fromNow();
};

/**
 * 判定是否在日期范围内
 * @param {Date|string|number} date - 要检查的日期
 * @param {Date|string|number} start - 开始日期
 * @param {Date|string|number} end - 结束日期
 * @returns {boolean} 是否在范围内
 */
const isWithinRange = (date, start, end) => {
  const m = moment(date);
  const startMoment = moment(start);
  const endMoment = moment(end);
  return m.isBetween(startMoment, endMoment);
};

/**
 * 获取一天的开始时间
 * @param {Date|string|number} date - 日期
 * @returns {Date} 一天开始时间
 */
const startOfDay = (date) => {
  return moment(date).startOf('day').toDate();
};

/**
 * 获取一天的结束时间
 * @param {Date|string|number} date - 日期
 * @returns {Date} 一天结束时间
 */
const endOfDay = (date) => {
  return moment(date).endOf('day').toDate();
};

module.exports = {
  formatDateTime,
  formatDate,
  formatTime,
  formatDateCN,
  parseDate,
  fromNow,
  isWithinRange,
  startOfDay,
  endOfDay
};