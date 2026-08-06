const router = require('express').Router();
const campaignController = require('../controllers/campaign.controller');
const validate = require('../middleware/validate');
const campaignValidator = require('../validators/campaign.validator');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', validate(campaignValidator.campaignQuery, 'query'), campaignController.listCampaigns);
router.post('/', validate(campaignValidator.createCampaign), campaignController.createCampaign);
router.get('/:id', campaignController.getCampaign);
router.put('/:id', validate(campaignValidator.updateCampaign), campaignController.updateCampaign);
router.delete('/:id', campaignController.deleteCampaign);
router.post('/:id/start', campaignController.startCampaign);
router.post('/:id/pause', campaignController.pauseCampaign);
router.post('/:id/resume', campaignController.resumeCampaign);
router.post('/:id/stop', campaignController.stopCampaign);
router.get('/:id/logs', campaignController.getCampaignLogs);

module.exports = router;
