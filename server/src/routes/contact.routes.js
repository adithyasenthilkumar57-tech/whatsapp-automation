const router = require('express').Router();
const contactController = require('../controllers/contact.controller');
const validate = require('../middleware/validate');
const contactValidator = require('../validators/contact.validator');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

// All routes require authentication
router.use(authenticate);

// Contact CRUD
router.get('/', validate(contactValidator.contactQuery, 'query'), contactController.listContacts);
router.post('/', validate(contactValidator.createContact), contactController.createContact);
router.get('/export', contactController.exportContacts);
router.get('/tags', contactController.listTags);
router.post('/tags', validate(contactValidator.createTag), contactController.createTag);
router.delete('/tags/:id', contactController.deleteTag);
router.post('/upload', upload.single('file'), contactController.uploadFile);
router.post('/import', validate(contactValidator.importContacts), contactController.importContacts);
router.get('/:id', contactController.getContact);
router.put('/:id', validate(contactValidator.updateContact), contactController.updateContact);
router.delete('/:id', contactController.deleteContact);

module.exports = router;
