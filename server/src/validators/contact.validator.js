const Joi = require('joi');

const createContact = Joi.object({
  phone: Joi.string().required().messages({
    'any.required': 'Phone number is required',
  }),
  name: Joi.string().max(100).allow(null, ''),
  email: Joi.string().email().allow(null, ''),
  business: Joi.string().max(100).allow(null, ''),
  city: Joi.string().max(100).allow(null, ''),
  customFields: Joi.object().allow(null),
  notes: Joi.string().max(1000).allow(null, ''),
  status: Joi.string().valid('ACTIVE', 'INACTIVE', 'INVALID').default('ACTIVE'),
  tagIds: Joi.array().items(Joi.string().uuid()).default([]),
});

const updateContact = Joi.object({
  phone: Joi.string(),
  name: Joi.string().max(100).allow(null, ''),
  email: Joi.string().email().allow(null, ''),
  business: Joi.string().max(100).allow(null, ''),
  city: Joi.string().max(100).allow(null, ''),
  customFields: Joi.object().allow(null),
  notes: Joi.string().max(1000).allow(null, ''),
  status: Joi.string().valid('ACTIVE', 'INACTIVE', 'INVALID'),
  tagIds: Joi.array().items(Joi.string().uuid()),
});

const importContacts = Joi.object({
  contacts: Joi.array()
    .items(
      Joi.object({
        phone: Joi.string().required(),
        name: Joi.string().allow(null, ''),
        email: Joi.string().email().allow(null, ''),
        business: Joi.string().allow(null, ''),
        city: Joi.string().allow(null, ''),
        customFields: Joi.object().allow(null),
      })
    )
    .min(1)
    .required(),
  skipDuplicates: Joi.boolean().default(true),
});

const contactQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().allow(''),
  status: Joi.string().valid('ACTIVE', 'INACTIVE', 'INVALID'),
  tag: Joi.string().uuid(),
  sortBy: Joi.string().valid('name', 'phone', 'createdAt', 'updatedAt').default('createdAt'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
});

const createTag = Joi.object({
  name: Joi.string().min(1).max(50).required(),
  color: Joi.string()
    .pattern(/^#[0-9a-fA-F]{6}$/)
    .default('#6366f1'),
});

module.exports = {
  createContact,
  updateContact,
  importContacts,
  contactQuery,
  createTag,
};
