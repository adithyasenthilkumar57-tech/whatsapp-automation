const prisma = require('../config/database');

/**
 * Get dashboard analytics for a user.
 */
async function getStats(userId) {
  const [
    totalContacts,
    activeContacts,
    totalMessages,
    sentMessages,
    deliveredMessages,
    failedMessages,
    totalCampaigns,
    activeCampaigns,
    totalTemplates,
  ] = await Promise.all([
    prisma.contact.count({ where: { userId } }),
    prisma.contact.count({ where: { userId, status: 'ACTIVE' } }),
    prisma.messageLog.count({ where: { userId } }),
    prisma.messageLog.count({ where: { userId, status: 'SENT' } }),
    prisma.messageLog.count({ where: { userId, status: 'DELIVERED' } }),
    prisma.messageLog.count({ where: { userId, status: 'FAILED' } }),
    prisma.campaign.count({ where: { userId } }),
    prisma.campaign.count({ where: { userId, status: { in: ['RUNNING', 'SCHEDULED'] } } }),
    prisma.template.count({ where: { userId } }),
  ]);

  const successRate =
    totalMessages > 0
      ? Math.round(((sentMessages + deliveredMessages) / totalMessages) * 100)
      : 0;

  return {
    contacts: {
      total: totalContacts,
      active: activeContacts,
    },
    messages: {
      total: totalMessages,
      sent: sentMessages,
      delivered: deliveredMessages,
      failed: failedMessages,
      successRate,
    },
    campaigns: {
      total: totalCampaigns,
      active: activeCampaigns,
    },
    templates: {
      total: totalTemplates,
    },
  };
}

/**
 * Get recent activity for dashboard.
 */
async function getRecentActivity(userId, limit = 10) {
  const [recentMessages, recentCampaigns] = await Promise.all([
    prisma.messageLog.findMany({
      where: { userId },
      include: {
        contact: { select: { name: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    }),
    prisma.campaign.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        status: true,
        sentCount: true,
        totalContacts: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: 'desc' },
      take: 5,
    }),
  ]);

  return {
    recentMessages,
    recentCampaigns,
  };
}

/**
 * Get message stats over time (last 7 days).
 */
async function getMessageChart(userId) {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const messages = await prisma.messageLog.findMany({
    where: {
      userId,
      createdAt: { gte: sevenDaysAgo },
    },
    select: {
      status: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'asc' },
  });

  // Group by date
  const chart = {};
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const key = date.toISOString().split('T')[0];
    chart[key] = { date: key, sent: 0, delivered: 0, failed: 0 };
  }

  messages.forEach((msg) => {
    const key = msg.createdAt.toISOString().split('T')[0];
    if (chart[key]) {
      if (msg.status === 'SENT') chart[key].sent++;
      else if (msg.status === 'DELIVERED') chart[key].delivered++;
      else if (msg.status === 'FAILED') chart[key].failed++;
    }
  });

  return Object.values(chart);
}

module.exports = { getStats, getRecentActivity, getMessageChart };
