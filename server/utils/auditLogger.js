const AuditLog = require('../models/AuditLog');

/**
 * Creates an audit log entry
 * @param {Object} params - Audit log parameters
 * @param {ObjectId} params.user - User who performed the action
 * @param {String} params.action - Action taken (e.g., "created task")
 * @param {String} params.entity - Entity type ('Task', 'Project', 'User')
 * @param {ObjectId} params.entityId - ID of the entity affected
 * @param {Object} [params.changes] - Before/after changes
 * @param {String} [params.ip] - IP address
 */
const logAudit = async ({ user, action, entity, entityId, changes, ip }) => {
  try {
    await AuditLog.create({
      user,
      action,
      entity,
      entityId,
      changes,
      ip,
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
};

module.exports = { logAudit };
