const campaignService = require('../services/campaign.service');
const response = require('../utils/apiResponse');

async function listCampaigns(req, res, next) {
  try {
    const result = await campaignService.listCampaigns(req.user.id, req.query);
    return response.paginated(res, result.campaigns, result.pagination);
  } catch (err) {
    next(err);
  }
}

async function getCampaign(req, res, next) {
  try {
    const campaign = await campaignService.getCampaign(req.user.id, req.params.id);
    return response.success(res, campaign);
  } catch (err) {
    next(err);
  }
}

async function createCampaign(req, res, next) {
  try {
    const campaign = await campaignService.createCampaign(req.user.id, req.body);
    return response.created(res, campaign, 'Campaign created');
  } catch (err) {
    next(err);
  }
}

async function updateCampaign(req, res, next) {
  try {
    const campaign = await campaignService.updateCampaign(req.user.id, req.params.id, req.body);
    return response.success(res, campaign, 'Campaign updated');
  } catch (err) {
    next(err);
  }
}

async function deleteCampaign(req, res, next) {
  try {
    const result = await campaignService.deleteCampaign(req.user.id, req.params.id);
    return response.success(res, result);
  } catch (err) {
    next(err);
  }
}

async function startCampaign(req, res, next) {
  try {
    const result = await campaignService.startCampaign(req.user.id, req.params.id);
    return response.success(res, result);
  } catch (err) {
    next(err);
  }
}

async function pauseCampaign(req, res, next) {
  try {
    const result = await campaignService.pauseCampaign(req.user.id, req.params.id);
    return response.success(res, result);
  } catch (err) {
    next(err);
  }
}

async function resumeCampaign(req, res, next) {
  try {
    const result = await campaignService.resumeCampaign(req.user.id, req.params.id);
    return response.success(res, result);
  } catch (err) {
    next(err);
  }
}

async function stopCampaign(req, res, next) {
  try {
    const result = await campaignService.stopCampaign(req.user.id, req.params.id);
    return response.success(res, result);
  } catch (err) {
    next(err);
  }
}

async function getCampaignLogs(req, res, next) {
  try {
    const result = await campaignService.getCampaignLogs(req.user.id, req.params.id, req.query);
    return response.paginated(res, result.logs, result.pagination);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  startCampaign,
  pauseCampaign,
  resumeCampaign,
  stopCampaign,
  getCampaignLogs,
};
