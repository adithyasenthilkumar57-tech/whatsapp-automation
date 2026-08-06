const settingsService = require('../services/settings.service');
const whatsappService = require('../services/whatsapp.service');
const response = require('../utils/apiResponse');

async function getSettings(req, res, next) {
  try {
    const settings = await settingsService.getSettings(req.user.id);
    return response.success(res, settings);
  } catch (err) {
    next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const settings = await settingsService.updateSettings(req.user.id, req.body);
    return response.success(res, settings, 'Settings updated');
  } catch (err) {
    next(err);
  }
}

async function testConnection(req, res, next) {
  try {
    const result = await whatsappService.testConnection(req.user.id);
    return response.success(res, result);
  } catch (err) {
    next(err);
  }
}

module.exports = { getSettings, updateSettings, testConnection };
