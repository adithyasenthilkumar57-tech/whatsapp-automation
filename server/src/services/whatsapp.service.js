const axios = require('axios');
const config = require('../config');
const prisma = require('../config/database');
const { decrypt } = require('../utils/encryption');
const logger = require('../utils/logger');

/**
 * Get the WhatsApp API URL for a user.
 */
function getApiUrl(phoneNumberId) {
  return `${config.whatsapp.baseUrl}/${config.whatsapp.apiVersion}/${phoneNumberId}/messages`;
}

/**
 * Send a WhatsApp template message to a single recipient.
 */
async function sendTemplateMessage({ accessToken, phoneNumberId, to, templateName, languageCode = 'en_US', parameters }) {
  const url = getApiUrl(phoneNumberId);

  // Clean phone number (strip leading +, spaces, dashes)
  const cleanTo = String(to).replace(/[^0-9]/g, '');

  const body = {
    messaging_product: 'whatsapp',
    to: cleanTo,
    type: 'template',
    template: {
      name: templateName,
      language: { code: languageCode || 'en_US' },
    },
  };

  // Add template parameters if provided
  if (Array.isArray(parameters) && parameters.length > 0 && parameters.some(p => p !== '')) {
    body.template.components = [
      {
        type: 'body',
        parameters: parameters.map((param) => ({
          type: 'text',
          text: String(param),
        })),
      },
    ];
  }

  try {
    const response = await axios.post(url, body, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    return {
      success: true,
      messageId: response.data.messages?.[0]?.id,
      status: 'sent',
    };
  } catch (err) {
    const errorData = err.response?.data?.error || {};
    logger.error(`WhatsApp API error: ${errorData.message || err.message}`);

    return {
      success: false,
      errorCode: String(errorData.code || err.response?.status || 'UNKNOWN'),
      errorMessage: errorData.message || err.message,
      status: 'failed',
    };
  }
}

/**
 * Send a text message (for non-template messages, if applicable).
 */
async function sendTextMessage({ accessToken, phoneNumberId, to, text }) {
  const url = getApiUrl(phoneNumberId);

  const body = {
    messaging_product: 'whatsapp',
    to,
    type: 'text',
    text: { body: text },
  };

  try {
    const response = await axios.post(url, body, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    return {
      success: true,
      messageId: response.data.messages?.[0]?.id,
      status: 'sent',
    };
  } catch (err) {
    const errorData = err.response?.data?.error || {};
    return {
      success: false,
      errorCode: String(errorData.code || 'UNKNOWN'),
      errorMessage: errorData.message || err.message,
      status: 'failed',
    };
  }
}

/**
 * Test WhatsApp API connection with user's credentials.
 */
async function testConnection(userId) {
  const settings = await prisma.setting.findUnique({
    where: { userId },
  });

  if (!settings?.metaAccessToken || !settings?.phoneNumberId) {
    const err = new Error('WhatsApp API credentials not configured');
    err.statusCode = 400;
    throw err;
  }

  const accessToken = decrypt(settings.metaAccessToken);
  const url = `${config.whatsapp.baseUrl}/${config.whatsapp.apiVersion}/${settings.phoneNumberId}`;

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      timeout: 15000,
    });

    return {
      connected: true,
      phoneNumber: response.data.display_phone_number,
      qualityRating: response.data.quality_rating,
      verifiedName: response.data.verified_name,
    };
  } catch (err) {
    return {
      connected: false,
      error: err.response?.data?.error?.message || err.message,
    };
  }
}

/**
 * Get user's decrypted WhatsApp credentials.
 */
async function getUserCredentials(userId) {
  const settings = await prisma.setting.findUnique({
    where: { userId },
  });

  if (!settings?.metaAccessToken || !settings?.phoneNumberId) {
    return null;
  }

  return {
    accessToken: decrypt(settings.metaAccessToken),
    phoneNumberId: settings.phoneNumberId,
  };
}

module.exports = {
  sendTemplateMessage,
  sendTextMessage,
  testConnection,
  getUserCredentials,
};
