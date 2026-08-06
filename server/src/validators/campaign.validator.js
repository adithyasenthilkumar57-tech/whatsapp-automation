const Joi = require('joi');

const createCampaign = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  templateId: Joi.string().uuid().required(),
  contactIds: Joi.array().items(Joi.string().uuid()).min(1).required(),
  scheduledAt: Joi.date().iso().min('now').allow(null),
});

const updateCampaign = Joi.object({
  name: Joi.string().min(1).max(100),
  templateId: Joi.string().uuid(),
  contactIds: Joi.array().items(Joi.string().uuid()).min(1),
  scheduledAt: Joi.date().iso().min('now').allow(null),
});

const campaignQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('DRAFT', 'SCHEDULED', 'RUNNING', 'PAUSED', 'COMPLETED', 'FAILED'),
  sortBy: Joi.string().valid('name', 'status', 'createdAt', 'scheduledAt').default('createdAt'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
});

module.exports = { createCampaign, updateCampaign, campaignQuery };
