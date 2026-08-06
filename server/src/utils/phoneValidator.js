/**
 * Validate and normalize a phone number for WhatsApp.
 * WhatsApp expects numbers in E.164 format without the + prefix.
 * Examples: 919876543210, 14155552671
 */
function validatePhoneNumber(phone) {
  if (!phone) return { valid: false, phone: null, reason: 'Phone number is required' };

  // Remove all non-digit characters
  let cleaned = String(phone).replace(/\D/g, '');

  // Remove leading zeros
  cleaned = cleaned.replace(/^0+/, '');

  // Must be between 7 and 15 digits (ITU-T E.164)
  if (cleaned.length < 7 || cleaned.length > 15) {
    return {
      valid: false,
      phone: cleaned,
      reason: `Invalid length: ${cleaned.length} digits (expected 7-15)`,
    };
  }

  return { valid: true, phone: cleaned, reason: null };
}

/**
 * Validate an array of phone numbers and return results.
 */
function validatePhoneNumbers(phones) {
  return phones.map((phone) => validatePhoneNumber(phone));
}

module.exports = { validatePhoneNumber, validatePhoneNumbers };
