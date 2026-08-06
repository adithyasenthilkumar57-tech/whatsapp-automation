const prisma = require('../config/database');

/**
 * List all users (admin only).
 */
async function listUsers(query = {}) {
  const { page = 1, limit = 20, search } = query;
  const skip = (page - 1) * limit;

  const where = {};
  if (search) {
    where.OR = [
      { email: { contains: search, mode: 'insensitive' } },
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isEmailVerified: true,
        lastLoginAt: true,
        createdAt: true,
        _count: {
          select: {
            contacts: true,
            campaigns: true,
            templates: true,
          },
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

/**
 * Update a user's role.
 */
async function updateUserRole(userId, role) {
  return prisma.user.update({
    where: { id: userId },
    data: { role },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
    },
  });
}

/**
 * Delete a user (admin only).
 */
async function deleteUser(userId) {
  await prisma.user.delete({ where: { id: userId } });
  return { message: 'User deleted successfully' };
}

/**
 * Get system-wide statistics (admin only).
 */
async function getSystemStats() {
  const [totalUsers, totalContacts, totalMessages, totalCampaigns] = await Promise.all([
    prisma.user.count(),
    prisma.contact.count(),
    prisma.messageLog.count(),
    prisma.campaign.count(),
  ]);

  return { totalUsers, totalContacts, totalMessages, totalCampaigns };
}

/**
 * Get activity logs (admin only).
 */
async function getActivityLogs(query = {}) {
  const { page = 1, limit = 50, userId } = query;
  const skip = (page - 1) * limit;

  const where = {};
  if (userId) where.userId = userId;

  const [logs, total] = await Promise.all([
    prisma.activityLog.findMany({
      where,
      include: {
        user: {
          select: { email: true, firstName: true, lastName: true },
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.activityLog.count({ where }),
  ]);

  return {
    logs,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

/**
 * Create an activity log entry.
 */
async function logActivity(userId, action, entity, entityId = null, details = null, ipAddress = null) {
  return prisma.activityLog.create({
    data: {
      userId,
      action,
      entity,
      entityId,
      details,
      ipAddress,
    },
  });
}

module.exports = {
  listUsers,
  updateUserRole,
  deleteUser,
  getSystemStats,
  getActivityLogs,
  logActivity,
};
