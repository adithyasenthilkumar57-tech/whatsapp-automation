const prisma = require('../config/database');
const { validatePhoneNumber } = require('../utils/phoneValidator');
const { parseFile, removeDuplicates, generateCSV } = require('../utils/csvParser');
const fs = require('fs');

/**
 * List contacts with pagination, search, and filtering.
 */
async function listContacts(userId, query) {
  const { page, limit, search, status, tag, sortBy, sortOrder } = query;
  const skip = (page - 1) * limit;

  const where = { userId };

  if (status) where.status = status;

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
      { email: { contains: search, mode: 'insensitive' } },
      { business: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (tag) {
    where.tags = { some: { tagId: tag } };
  }

  const [contacts, total] = await Promise.all([
    prisma.contact.findMany({
      where,
      include: {
        tags: {
          include: { tag: true },
        },
      },
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
    }),
    prisma.contact.count({ where }),
  ]);

  // Flatten tags for cleaner response
  const formattedContacts = contacts.map((c) => ({
    ...c,
    tags: c.tags.map((ct) => ct.tag),
  }));

  return {
    contacts: formattedContacts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Get a single contact by ID.
 */
async function getContact(userId, contactId) {
  const contact = await prisma.contact.findFirst({
    where: { id: contactId, userId },
    include: {
      tags: { include: { tag: true } },
      messageLogs: {
        take: 10,
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!contact) {
    const err = new Error('Contact not found');
    err.statusCode = 404;
    throw err;
  }

  return {
    ...contact,
    tags: contact.tags.map((ct) => ct.tag),
  };
}

/**
 * Create a new contact.
 */
async function createContact(userId, data) {
  const { tagIds, ...contactData } = data;

  // Validate phone number
  const phoneResult = validatePhoneNumber(contactData.phone);
  if (!phoneResult.valid) {
    const err = new Error(phoneResult.reason);
    err.statusCode = 400;
    throw err;
  }
  contactData.phone = phoneResult.phone;

  const contact = await prisma.contact.create({
    data: {
      ...contactData,
      userId,
      tags: tagIds?.length
        ? {
            create: tagIds.map((tagId) => ({ tagId })),
          }
        : undefined,
    },
    include: {
      tags: { include: { tag: true } },
    },
  });

  return {
    ...contact,
    tags: contact.tags.map((ct) => ct.tag),
  };
}

/**
 * Update a contact.
 */
async function updateContact(userId, contactId, data) {
  const { tagIds, ...contactData } = data;

  // Verify ownership
  const existing = await prisma.contact.findFirst({
    where: { id: contactId, userId },
  });
  if (!existing) {
    const err = new Error('Contact not found');
    err.statusCode = 404;
    throw err;
  }

  // Validate phone if provided
  if (contactData.phone) {
    const phoneResult = validatePhoneNumber(contactData.phone);
    if (!phoneResult.valid) {
      const err = new Error(phoneResult.reason);
      err.statusCode = 400;
      throw err;
    }
    contactData.phone = phoneResult.phone;
  }

  // Update tags if provided
  if (tagIds !== undefined) {
    await prisma.contactTag.deleteMany({ where: { contactId } });
    if (tagIds.length > 0) {
      await prisma.contactTag.createMany({
        data: tagIds.map((tagId) => ({ contactId, tagId })),
      });
    }
  }

  const contact = await prisma.contact.update({
    where: { id: contactId },
    data: contactData,
    include: {
      tags: { include: { tag: true } },
    },
  });

  return {
    ...contact,
    tags: contact.tags.map((ct) => ct.tag),
  };
}

/**
 * Delete a contact.
 */
async function deleteContact(userId, contactId) {
  const existing = await prisma.contact.findFirst({
    where: { id: contactId, userId },
  });
  if (!existing) {
    const err = new Error('Contact not found');
    err.statusCode = 404;
    throw err;
  }

  await prisma.contact.delete({ where: { id: contactId } });
  return { message: 'Contact deleted successfully' };
}

/**
 * Upload and parse a file for import preview.
 */
async function uploadFile(filePath) {
  try {
    const result = parseFile(filePath);

    // Clean up uploaded file
    fs.unlink(filePath, () => {});

    return result;
  } catch (err) {
    fs.unlink(filePath, () => {});
    throw err;
  }
}

/**
 * Import contacts from parsed data.
 */
async function importContacts(userId, { contacts, skipDuplicates }) {
  const results = {
    imported: 0,
    duplicates: 0,
    invalid: 0,
    errors: [],
  };

  for (const contact of contacts) {
    try {
      const phoneResult = validatePhoneNumber(contact.phone);
      if (!phoneResult.valid) {
        results.invalid++;
        results.errors.push({
          phone: contact.phone,
          reason: phoneResult.reason,
        });
        continue;
      }

      // Sanitize fields
      let email = contact.email ? String(contact.email).trim() : null;
      if (
        email &&
        (email === '-' ||
          email.toLowerCase().includes('not available') ||
          email.toLowerCase() === 'n/a' ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      ) {
        email = null;
      }

      let name = contact.name ? String(contact.name).trim() : null;
      if (name === '-') name = null;

      let business = contact.business ? String(contact.business).trim() : null;
      if (business === '-') business = null;

      let city = contact.city ? String(contact.city).trim() : null;
      if (city === '-') city = null;

      // Check for existing contact
      const existing = await prisma.contact.findFirst({
        where: { userId, phone: phoneResult.phone },
      });

      if (existing) {
        results.duplicates++;
        if (skipDuplicates) continue;

        // Update existing contact
        await prisma.contact.update({
          where: { id: existing.id },
          data: {
            name: name || existing.name,
            email: email || existing.email,
            business: business || existing.business,
            city: city || existing.city,
            customFields: contact.customFields || existing.customFields,
          },
        });
        results.imported++;
        continue;
      }

      await prisma.contact.create({
        data: {
          userId,
          phone: phoneResult.phone,
          name,
          email,
          business,
          city,
          customFields: contact.customFields || null,
        },
      });
      results.imported++;
    } catch (err) {
      results.errors.push({
        phone: contact.phone,
        reason: err.message,
      });
    }
  }

  return results;
}

/**
 * Export contacts to CSV.
 */
async function exportContacts(userId) {
  const contacts = await prisma.contact.findMany({
    where: { userId },
    include: {
      tags: { include: { tag: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const data = contacts.map((c) => ({
    Name: c.name || '',
    Phone: c.phone,
    Email: c.email || '',
    Business: c.business || '',
    City: c.city || '',
    Status: c.status,
    Tags: c.tags.map((ct) => ct.tag.name).join(', '),
    Notes: c.notes || '',
    'Created At': c.createdAt.toISOString(),
  }));

  return generateCSV(data);
}

/**
 * List tags for a user.
 */
async function listTags(userId) {
  return prisma.tag.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
  });
}

/**
 * Create a tag.
 */
async function createTag(userId, data) {
  return prisma.tag.create({
    data: {
      ...data,
      userId,
    },
  });
}

/**
 * Delete a tag.
 */
async function deleteTag(userId, tagId) {
  const tag = await prisma.tag.findFirst({
    where: { id: tagId, userId },
  });
  if (!tag) {
    const err = new Error('Tag not found');
    err.statusCode = 404;
    throw err;
  }

  await prisma.tag.delete({ where: { id: tagId } });
  return { message: 'Tag deleted successfully' };
}

module.exports = {
  listContacts,
  getContact,
  createContact,
  updateContact,
  deleteContact,
  uploadFile,
  importContacts,
  exportContacts,
  listTags,
  createTag,
  deleteTag,
};
