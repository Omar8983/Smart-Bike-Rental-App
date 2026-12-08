const service = require('../services/rentals.service');
const asyncHandler = require('../utils/asyncHandler');

exports.history = asyncHandler(async (req, res) => res.json({ rentals: await service.history(req.user.id) }));
exports.end = asyncHandler(async (req, res) => res.json(await service.endRental(req.params.id, req.user.id, req.body)));
