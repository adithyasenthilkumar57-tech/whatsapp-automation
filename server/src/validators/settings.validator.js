const Joi = require('joi');

const updateSettings = Joi.object({
  metaAccessToken: Joi.string().allow(null, ''),
  phoneNumberId: Joi.string().allow(null, ''),
  webhookVerifyToken: Joi.string().allow(null, ''),
  businessName: Joi.string().max(100).allow(null, ''),
  timezone: Joi.string().max(50).default('UTC'),
});

module.exports = { updateSettings };
