const prisma = require('../config/database');

/**
 * Extract variables from template body (e.g., {{name}}, {{business}}).
 */
function extractVariables(body) {
  const regex = /\{\{(\w+)\}\}/g;
  const variables = [];
  let match;
  while ((match = regex.exec(body)) !== null) {
    if (!variables.includes(match[1])) {
      variables.push(match[1]);
    }
  }
  return variables;
}

/**
 * Replace variables in template body with actual values.
 */
function renderTemplate(body, variables) {
  let rendered = body;
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    rendered = rendered.replace(regex, value || '');
  }
  return rendered;
}

/**
 * List templates for a user.
 */
async function listTemplates(userId, query = {}) {
  const { category, status, search } = query;
  const where = { userId };

  if (category) where.category = category;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { body: { contains: search, mode: 'insensitive' } },
    ];
  }

  return prisma.template.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
  });
}

/**
 * Get a single template.
 */
async function getTemplate(userId, templateId) {
  const template = await prisma.template.findFirst({
    where: { id: templateId, userId },
  });

  if (!template) {
    const err = new Error('Template not found');
    err.statusCode = 404;
    throw err;
  }

  return template;
}

/**
 * Create a new template.
 */
async function createTemplate(userId, data) {
  // Auto-extract variables from body
  const variables = extractVariables(data.body);

  return prisma.template.create({
    data: {
      ...data,
      userId,
      variables,
    },
  });
}

/**
 * Update a template.
 */
async function updateTemplate(userId, templateId, data) {
  const existing = await prisma.template.findFirst({
    where: { id: templateId, userId },
  });
  if (!existing) {
    const err = new Error('Template not found');
    err.statusCode = 404;
    throw err;
  }

  // Re-extract variables if body changed
  if (data.body) {
    data.variables = extractVariables(data.body);
  }

  return prisma.template.update({
    where: { id: templateId },
    data,
  });
}

/**
 * Delete a template.
 */
async function deleteTemplate(userId, templateId) {
  const existing = await prisma.template.findFirst({
    where: { id: templateId, userId },
  });
  if (!existing) {
    const err = new Error('Template not found');
    err.statusCode = 404;
    throw err;
  }

  await prisma.template.delete({ where: { id: templateId } });
  return { message: 'Template deleted successfully' };
}

/**
 * Preview a template with variable substitution.
 */
async function previewTemplate(userId, templateId, variables) {
  const template = await getTemplate(userId, templateId);
  const rendered = renderTemplate(template.body, variables);

  return {
    original: template.body,
    rendered,
    variables: template.variables,
  };
}

/**
 * Get unique template categories for a user.
 */
async function getCategories(userId) {
  const templates = await prisma.template.findMany({
    where: { userId },
    select: { category: true },
    distinct: ['category'],
  });
  return templates.map((t) => t.category);
}

module.exports = {
  listTemplates,
  getTemplate,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  previewTemplate,
  getCategories,
  extractVariables,
  renderTemplate,
};
