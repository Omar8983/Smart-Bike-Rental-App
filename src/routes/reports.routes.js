const express = require('express');
const controller = require('../controllers/reports.controller');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.post('/reports', authenticate, controller.create);
router.get('/reports', authenticate, authorize('admin', 'company'), controller.list);
router.get('/admin/stats', authenticate, authorize('admin', 'company'), controller.adminStats);
module.exports = router;
