const adminService = require('../services/admin.service');
const response = require('../utils/apiResponse');

async function listUsers(req, res, next) {
  try {
    const result = await adminService.listUsers(req.query);
    return response.paginated(res, result.users, result.pagination);
  } catch (err) {
    next(err);
  }
}

async function updateUserRole(req, res, next) {
  try {
    const user = await adminService.updateUserRole(req.params.id, req.body.role);
    return response.success(res, user, 'User role updated');
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const result = await adminService.deleteUser(req.params.id);
    return response.success(res, result);
  } catch (err) {
    next(err);
  }
}

async function getSystemStats(req, res, next) {
  try {
    const stats = await adminService.getSystemStats();
    return response.success(res, stats);
  } catch (err) {
    next(err);
  }
}

async function getActivityLogs(req, res, next) {
  try {
    const result = await adminService.getActivityLogs(req.query);
    return response.paginated(res, result.logs, result.pagination);
  } catch (err) {
    next(err);
  }
}

module.exports = { listUsers, updateUserRole, deleteUser, getSystemStats, getActivityLogs };
