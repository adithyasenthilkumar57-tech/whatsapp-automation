const templateService = require('../services/template.service');
const response = require('../utils/apiResponse');

async function listTemplates(req, res, next) {
  try {
    const templates = await templateService.listTemplates(req.user.id, req.query);
    return response.success(res, templates);
  } catch (err) {
    next(err);
  }
}

async function getTemplate(req, res, next) {
  try {
    const template = await templateService.getTemplate(req.user.id, req.params.id);
    return response.success(res, template);
  } catch (err) {
    next(err);
  }
}

async function createTemplate(req, res, next) {
  try {
    const template = await templateService.createTemplate(req.user.id, req.body);
    return response.created(res, template, 'Template created');
  } catch (err) {
    next(err);
  }
}

async function updateTemplate(req, res, next) {
  try {
    const template = await templateService.updateTemplate(req.user.id, req.params.id, req.body);
    return response.success(res, template, 'Template updated');
  } catch (err) {
    next(err);
  }
}

async function deleteTemplate(req, res, next) {
  try {
    const result = await templateService.deleteTemplate(req.user.id, req.params.id);
    return response.success(res, result);
  } catch (err) {
    next(err);
  }
}

async function previewTemplate(req, res, next) {
  try {
    const result = await templateService.previewTemplate(req.user.id, req.params.id, req.body.variables);
    return response.success(res, result);
  } catch (err) {
    next(err);
  }
}

async function getCategories(req, res, next) {
  try {
    const categories = await templateService.getCategories(req.user.id);
    return response.success(res, categories);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listTemplates,
  getTemplate,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  previewTemplate,
  getCategories,
};
