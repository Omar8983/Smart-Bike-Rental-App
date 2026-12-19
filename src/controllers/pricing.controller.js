const service = require('../services/pricing.service');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => res.json({ pricing_plans: await service.list() }));
