const service = require('../services/reports.service');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => res.status(201).json({ report: await service.create(req.user.id, req.body) }));
exports.list = asyncHandler(async (req, res) => res.json({ reports: await service.list() }));
exports.adminStats = asyncHandler(async (req, res) => res.json({ stats: await service.adminStats() }));
