const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const NoticeAttachment = sequelize.define('NoticeAttachment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  notice_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'notices',
      key: 'id'
    }
  },
  filename: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  original_name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  filepath: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  size: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  mime_type: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  uploaded_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'notice_attachments',
  timestamps: true,
  indexes: [
    { fields: ['notice_id'] },
    { fields: ['uploaded_by'] }
  ]
});

module.exports = NoticeAttachment;