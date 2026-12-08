const service = require('../services/users.service');
const asyncHandler = require('../utils/asyncHandler');

exports.me = asyncHandler(async (req, res) => res.json({ user: await service.getMe(req.user.id) }));
exports.updateMe = asyncHandler(async (req, res) => res.json({ user: await service.updateMe(req.user.id, req.body) }));
exports.stats = asyncHandler(async (req, res) => res.json({ stats: await service.getStats(req.user.id) }));
