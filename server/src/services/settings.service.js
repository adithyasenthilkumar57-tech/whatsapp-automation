const prisma = require('../config/database');
const { encrypt, decrypt } = require('../utils/encryption');

/**
 * Get settings for a user.
 */
async function getSettings(userId) {
  let settings = await prisma.setting.findUnique({
    where: { userId },
  });

  if (!settings) {
    // Create default settings
    settings = await prisma.setting.create({
      data: { userId, timezone: 'UTC' },
    });
  }

  // Mask the access token for display
  return {
    ...settings,
    metaAccessToken: settings.metaAccessToken ? '••••••••' + decrypt(settings.metaAccessToken).slice(-8) : null,
    hasAccessToken: !!settings.metaAccessToken,
  };
}

/**
 * Update settings for a user.
 */
async function updateSettings(userId, data) {
  // Encrypt the access token if provided
  if (data.metaAccessToken && data.metaAccessToken !== '') {
    data.metaAccessToken = encrypt(data.metaAccessToken);
  } else if (data.metaAccessToken === '') {
    data.metaAccessToken = null;
  } else {
    // Don't update the token if not provided
    delete data.metaAccessToken;
  }

  const settings = await prisma.setting.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });

  return {
    ...settings,
    metaAccessToken: settings.metaAccessToken ? '••••••••' : null,
    hasAccessToken: !!settings.metaAccessToken,
  };
}

module.exports = { getSettings, updateSettings };
