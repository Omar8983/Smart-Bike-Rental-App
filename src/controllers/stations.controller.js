const service = require('../services/stations.service');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => res.json({ stations: await service.list() }));
exports.create = asyncHandler(async (req, res) => res.status(201).json({ station: await service.create(req.body) }));
