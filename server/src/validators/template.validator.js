const Joi = require('joi');

const createTemplate = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  category: Joi.string().max(50).default('general'),
  body: Joi.string().min(1).max(4096).required(),
  variables: Joi.array().items(Joi.string()).default([]),
  status: Joi.string().valid('DRAFT', 'ACTIVE').default('DRAFT'),
});

const updateTemplate = Joi.object({
  name: Joi.string().min(1).max(100),
  category: Joi.string().max(50),
  body: Joi.string().min(1).max(4096),
  variables: Joi.array().items(Joi.string()),
  status: Joi.string().valid('DRAFT', 'ACTIVE'),
});

const previewTemplate = Joi.object({
  variables: Joi.object().required().messages({
    'any.required': 'Variables object is required for preview',
  }),
});

module.exports = { createTemplate, updateTemplate, previewTemplate };
