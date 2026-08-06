const dashboardService = require('../services/dashboard.service');
const response = require('../utils/apiResponse');

async function getStats(req, res, next) {
  try {
    const stats = await dashboardService.getStats(req.user.id);
    return response.success(res, stats);
  } catch (err) {
    next(err);
  }
}

async function getRecentActivity(req, res, next) {
  try {
    const activity = await dashboardService.getRecentActivity(req.user.id);
    return response.success(res, activity);
  } catch (err) {
    next(err);
  }
}

async function getMessageChart(req, res, next) {
  try {
    const chart = await dashboardService.getMessageChart(req.user.id);
    return response.success(res, chart);
  } catch (err) {
    next(err);
  }
}

module.exports = { getStats, getRecentActivity, getMessageChart };
