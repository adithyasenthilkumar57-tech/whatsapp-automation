const prisma = require('../config/database');
const whatsappService = require('./whatsapp.service');
const templateService = require('./template.service');
const logger = require('../utils/logger');

/**
 * List campaigns for a user.
 */
async function listCampaigns(userId, query) {
  const { page, limit, status, sortBy, sortOrder } = query;
  const skip = (page - 1) * limit;

  const where = { userId };
  if (status) where.status = status;

  const [campaigns, total] = await Promise.all([
    prisma.campaign.findMany({
      where,
      include: {
        template: { select: { id: true, name: true, category: true } },
        _count: { select: { campaignContacts: true } },
      },
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
    }),
    prisma.campaign.count({ where }),
  ]);

  return {
    campaigns,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Get campaign details with message logs.
 */
async function getCampaign(userId, campaignId) {
  const campaign = await prisma.campaign.findFirst({
    where: { id: campaignId, userId },
    include: {
      template: true,
      campaignContacts: {
        include: {
          contact: { select: { id: true, name: true, phone: true } },
        },
      },
    },
  });

  if (!campaign) {
    const err = new Error('Campaign not found');
    err.statusCode = 404;
    throw err;
  }

  return campaign;
}

/**
 * Create a new campaign.
 */
async function createCampaign(userId, data) {
  const { contactIds, ...campaignData } = data;

  // Verify template exists and belongs to user
  const template = await prisma.template.findFirst({
    where: { id: campaignData.templateId, userId },
  });
  if (!template) {
    const err = new Error('Template not found');
    err.statusCode = 404;
    throw err;
  }

  // Verify contacts exist
  const contacts = await prisma.contact.findMany({
    where: { id: { in: contactIds }, userId, status: 'ACTIVE' },
  });

  if (contacts.length === 0) {
    const err = new Error('No valid contacts selected');
    err.statusCode = 400;
    throw err;
  }

  const campaign = await prisma.campaign.create({
    data: {
      ...campaignData,
      userId,
      totalContacts: contacts.length,
      status: campaignData.scheduledAt ? 'SCHEDULED' : 'DRAFT',
      campaignContacts: {
        create: contacts.map((c) => ({
          contactId: c.id,
        })),
      },
    },
    include: {
      template: { select: { id: true, name: true } },
      _count: { select: { campaignContacts: true } },
    },
  });

  return campaign;
}

/**
 * Update a campaign (only if DRAFT or SCHEDULED).
 */
async function updateCampaign(userId, campaignId, data) {
  const existing = await prisma.campaign.findFirst({
    where: { id: campaignId, userId },
  });
  if (!existing) {
    const err = new Error('Campaign not found');
    err.statusCode = 404;
    throw err;
  }

  if (!['DRAFT', 'SCHEDULED'].includes(existing.status)) {
    const err = new Error('Can only edit draft or scheduled campaigns');
    err.statusCode = 400;
    throw err;
  }

  const { contactIds, ...campaignData } = data;

  // Update contacts if provided
  if (contactIds) {
    await prisma.campaignContact.deleteMany({ where: { campaignId } });
    const contacts = await prisma.contact.findMany({
      where: { id: { in: contactIds }, userId, status: 'ACTIVE' },
    });
    await prisma.campaignContact.createMany({
      data: contacts.map((c) => ({ campaignId, contactId: c.id })),
    });
    campaignData.totalContacts = contacts.length;
  }

  return prisma.campaign.update({
    where: { id: campaignId },
    data: campaignData,
    include: {
      template: { select: { id: true, name: true } },
    },
  });
}

/**
 * Delete a campaign (only if DRAFT or SCHEDULED).
 */
async function deleteCampaign(userId, campaignId) {
  const existing = await prisma.campaign.findFirst({
    where: { id: campaignId, userId },
  });
  if (!existing) {
    const err = new Error('Campaign not found');
    err.statusCode = 404;
    throw err;
  }

  if (['RUNNING'].includes(existing.status)) {
    const err = new Error('Cannot delete a running campaign. Stop it first.');
    err.statusCode = 400;
    throw err;
  }

  await prisma.campaign.delete({ where: { id: campaignId } });
  return { message: 'Campaign deleted successfully' };
}

/**
 * Start a campaign — sends messages to all pending contacts.
 */
async function startCampaign(userId, campaignId) {
  const campaign = await prisma.campaign.findFirst({
    where: { id: campaignId, userId },
    include: {
      template: true,
      campaignContacts: {
        where: { status: 'PENDING' },
        include: {
          contact: true,
        },
      },
    },
  });

  if (!campaign) {
    const err = new Error('Campaign not found');
    err.statusCode = 404;
    throw err;
  }

  if (!['DRAFT', 'SCHEDULED', 'PAUSED'].includes(campaign.status)) {
    const err = new Error('Campaign cannot be started in its current state');
    err.statusCode = 400;
    throw err;
  }

  // Get user's WhatsApp credentials
  const credentials = await whatsappService.getUserCredentials(userId);
  if (!credentials) {
    const err = new Error('WhatsApp API credentials not configured. Go to Settings.');
    err.statusCode = 400;
    throw err;
  }

  // Update campaign status
  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status: 'RUNNING', startedAt: campaign.startedAt || new Date() },
  });

  // Process messages asynchronously
  processCampaignMessages(userId, campaignId, campaign, credentials).catch((err) => {
    logger.error(`Campaign ${campaignId} processing error:`, err.message);
  });

  return { message: 'Campaign started', status: 'RUNNING' };
}

/**
 * Process campaign messages (runs in background).
 */
async function processCampaignMessages(userId, campaignId, campaign, credentials) {
  const pendingContacts = await prisma.campaignContact.findMany({
    where: { campaignId, status: 'PENDING' },
    include: { contact: true },
  });

  const fullCampaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: { template: true },
  });

  if (!fullCampaign) return;

  let sentCount = fullCampaign.sentCount || 0;
  let failedCount = fullCampaign.failedCount || 0;

  for (const cc of pendingContacts) {
    // Check if campaign was paused/stopped
    const current = await prisma.campaign.findUnique({
      where: { id: campaignId },
      select: { status: true },
    });

    if (!current || current.status !== 'RUNNING') {
      logger.info(`Campaign ${campaignId} was ${current?.status}. Stopping processing.`);
      return;
    }

    const contact = cc.contact;

    // Render template with contact data
    const rendered = templateService.renderTemplate(fullCampaign.template.body, {
      name: contact.name || '',
      business: contact.business || '',
      city: contact.city || '',
      email: contact.email || '',
      phone: contact.phone,
      ...(contact.customFields || {}),
    });

    // Send message via WhatsApp API
    const result = await whatsappService.sendTemplateMessage({
      accessToken: credentials.accessToken,
      phoneNumberId: credentials.phoneNumberId,
      to: contact.phone,
      templateName: fullCampaign.template.name,
      parameters: rendered && rendered !== fullCampaign.template.body ? [rendered] : [],
    });

    // Log the message
    await prisma.messageLog.create({
      data: {
        userId,
        campaignId,
        contactId: contact.id,
        waMessageId: result.messageId || null,
        phone: contact.phone,
        templateName: fullCampaign.template.name,
        templateParams: { rendered },
        status: result.success ? 'SENT' : 'FAILED',
        errorCode: result.errorCode || null,
        errorMessage: result.errorMessage || null,
        sentAt: result.success ? new Date() : null,
      },
    });

    // Update campaign contact status
    await prisma.campaignContact.update({
      where: { id: cc.id },
      data: { status: result.success ? 'SENT' : 'FAILED' },
    });

    if (result.success) {
      sentCount++;
    } else {
      failedCount++;
    }

    // Update campaign counters
    await prisma.campaign.update({
      where: { id: campaignId },
      data: { sentCount, failedCount },
    });

    // Throttle to avoid rate limits (1 second delay)
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  // Mark campaign as completed
  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status: 'COMPLETED', completedAt: new Date() },
  });

  logger.info(`Campaign ${campaignId} completed. Sent: ${sentCount}, Failed: ${failedCount}`);
}

/**
 * Pause a running campaign.
 */
async function pauseCampaign(userId, campaignId) {
  const campaign = await prisma.campaign.findFirst({
    where: { id: campaignId, userId, status: 'RUNNING' },
  });
  if (!campaign) {
    const err = new Error('No running campaign found with this ID');
    err.statusCode = 404;
    throw err;
  }

  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status: 'PAUSED' },
  });

  return { message: 'Campaign paused', status: 'PAUSED' };
}

/**
 * Resume a paused campaign.
 */
async function resumeCampaign(userId, campaignId) {
  return startCampaign(userId, campaignId);
}

/**
 * Stop a campaign completely.
 */
async function stopCampaign(userId, campaignId) {
  const campaign = await prisma.campaign.findFirst({
    where: { id: campaignId, userId, status: { in: ['RUNNING', 'PAUSED'] } },
  });
  if (!campaign) {
    const err = new Error('No active campaign found with this ID');
    err.statusCode = 404;
    throw err;
  }

  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status: 'COMPLETED', completedAt: new Date() },
  });

  return { message: 'Campaign stopped', status: 'COMPLETED' };
}

/**
 * Get campaign message logs.
 */
async function getCampaignLogs(userId, campaignId, query = {}) {
  const { page = 1, limit = 50 } = query;
  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    prisma.messageLog.findMany({
      where: { campaignId, userId },
      include: {
        contact: { select: { name: true, phone: true } },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.messageLog.count({ where: { campaignId, userId } }),
  ]);

  return {
    logs,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

module.exports = {
  listCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  startCampaign,
  pauseCampaign,
  resumeCampaign,
  stopCampaign,
  getCampaignLogs,
};
