const router = require('express').Router();
const settingsController = require('../controllers/settings.controller');
const validate = require('../middleware/validate');
const settingsValidator = require('../validators/settings.validator');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', settingsController.getSettings);
router.put('/', validate(settingsValidator.updateSettings), settingsController.updateSettings);
router.post('/test-connection', settingsController.testConnection);

module.exports = router;
