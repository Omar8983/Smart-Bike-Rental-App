const service = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');

exports.register = asyncHandler(async (req, res) => res.status(201).json({ user: await service.register(req.body) }));
exports.login = asyncHandler(async (req, res) => res.json(await service.login(req.body)));
