const contactService = require('../services/contact.service');
const response = require('../utils/apiResponse');

async function listContacts(req, res, next) {
  try {
    const result = await contactService.listContacts(req.user.id, req.query);
    return response.paginated(res, result.contacts, result.pagination);
  } catch (err) {
    next(err);
  }
}

async function getContact(req, res, next) {
  try {
    const contact = await contactService.getContact(req.user.id, req.params.id);
    return response.success(res, contact);
  } catch (err) {
    next(err);
  }
}

async function createContact(req, res, next) {
  try {
    const contact = await contactService.createContact(req.user.id, req.body);
    return response.created(res, contact, 'Contact created');
  } catch (err) {
    next(err);
  }
}

async function updateContact(req, res, next) {
  try {
    const contact = await contactService.updateContact(req.user.id, req.params.id, req.body);
    return response.success(res, contact, 'Contact updated');
  } catch (err) {
    next(err);
  }
}

async function deleteContact(req, res, next) {
  try {
    const result = await contactService.deleteContact(req.user.id, req.params.id);
    return response.success(res, result);
  } catch (err) {
    next(err);
  }
}

async function uploadFile(req, res, next) {
  try {
    if (!req.file) {
      return response.badRequest(res, 'No file uploaded');
    }
    const result = await contactService.uploadFile(req.file.path);
    return response.success(res, result, 'File parsed successfully');
  } catch (err) {
    next(err);
  }
}

async function importContacts(req, res, next) {
  try {
    const result = await contactService.importContacts(req.user.id, req.body);
    return response.success(res, result, 'Import completed');
  } catch (err) {
    next(err);
  }
}

async function exportContacts(req, res, next) {
  try {
    const csv = await contactService.exportContacts(req.user.id);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=contacts.csv');
    return res.send(csv);
  } catch (err) {
    next(err);
  }
}

async function listTags(req, res, next) {
  try {
    const tags = await contactService.listTags(req.user.id);
    return response.success(res, tags);
  } catch (err) {
    next(err);
  }
}

async function createTag(req, res, next) {
  try {
    const tag = await contactService.createTag(req.user.id, req.body);
    return response.created(res, tag, 'Tag created');
  } catch (err) {
    next(err);
  }
}

async function deleteTag(req, res, next) {
  try {
    const result = await contactService.deleteTag(req.user.id, req.params.id);
    return response.success(res, result);
  } catch (err) {
    next(err);
  }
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
