const express = require('express');
const controller = require('../controllers/stations.controller');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.get('/', authenticate, controller.list);
router.post('/', authenticate, authorize('admin', 'company'), controller.create);
module.exports = router;
