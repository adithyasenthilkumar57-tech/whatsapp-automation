const router = require('express').Router();
const templateController = require('../controllers/template.controller');
const validate = require('../middleware/validate');
const templateValidator = require('../validators/template.validator');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', templateController.listTemplates);
router.post('/', validate(templateValidator.createTemplate), templateController.createTemplate);
router.get('/categories', templateController.getCategories);
router.get('/:id', templateController.getTemplate);
router.put('/:id', validate(templateValidator.updateTemplate), templateController.updateTemplate);
router.delete('/:id', templateController.deleteTemplate);
router.post('/:id/preview', validate(templateValidator.previewTemplate), templateController.previewTemplate);

module.exports = router;
