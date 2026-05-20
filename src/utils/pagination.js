/**
 * 分页工具
 */

/**
 * 解析分页参数
 * @param {object} query - 请求查询参数
 * @returns {object} 分页参数对象
 */
const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const pageSize = Math.min(
    100, // 最大每页数量限制
    Math.max(1, parseInt(query.pageSize, 10) || 10)
  );
  const offset = (page - 1) * pageSize;

  return {
    page,
    pageSize,
    offset,
    limit: pageSize
  };
};

/**
 * 构建 Sequelize 分页查询选项
 * @param {object} query - 请求查询参数
 * @returns {object} Sequelize 分页选项
 */
const buildPaginatedQuery = (query) => {
  const { page, pageSize, offset, limit } = parsePagination(query);

  return {
    limit,
    offset
  };
};

/**
 * 获取分页元数据
 * @param {number} total - 总记录数
 * @param {object} pagination - 分页参数
 * @returns {object} 分页元数据
 */
const getPaginationMeta = (total, pagination) => {
  const { page, pageSize } = pagination;
  const totalPages = Math.ceil(total / pageSize);

  return {
    total,
    page,
    pageSize,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1
  };
};

module.exports = {
  parsePagination,
  buildPaginatedQuery,
  getPaginationMeta
};