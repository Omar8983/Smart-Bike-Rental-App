const service = require('../services/bikes.service');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => res.json({ bikes: await service.list(req.query) }));
exports.create = asyncHandler(async (req, res) => res.status(201).json({ bike: await service.create(req.body) }));
exports.updateStatus = asyncHandler(async (req, res) => res.json({ bike: await service.updateStatus(req.params.id, req.body.status) }));
exports.unlock = asyncHandler(async (req, res) => res.status(201).json(await service.unlockAndStartTrip(req.params.id, req.user.id, req.body)));
exports.lockStatus = asyncHandler(async (req, res) => res.json(await service.lockStatus(req.params.id)));
exports.reportLocation = asyncHandler(async (req, res) => res.json({ location: await service.updateLocation(req.params.id, req.body) }));
exports.getLocation = asyncHandler(async (req, res) => res.json({ location: await service.getLocation(req.params.id) }));
