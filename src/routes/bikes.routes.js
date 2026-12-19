const express = require('express');
const controller = require('../controllers/bikes.controller');
const { authenticate, authorize } = require('../middleware/auth');
const deviceAuth = require('../middleware/deviceAuth');
const validateId = require('../middleware/validateId');

const router = express.Router();
router.get('/', authenticate, controller.list);
router.post('/', authenticate, authorize('admin', 'company'), controller.create);
router.patch('/:id/status', authenticate, authorize('admin', 'company'), validateId, controller.updateStatus);
router.post('/:id/unlock', authenticate, validateId, controller.unlock);
router.get('/:id/lock-status', deviceAuth, validateId, controller.lockStatus);
router.post('/:id/location', deviceAuth, validateId, controller.reportLocation);
router.get('/:id/location', authenticate, validateId, controller.getLocation);
module.exports = router;
