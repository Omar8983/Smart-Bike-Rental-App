const express = require('express');
const controller = require('../controllers/pricing.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.get('/', authenticate, controller.list);
module.exports = router;
