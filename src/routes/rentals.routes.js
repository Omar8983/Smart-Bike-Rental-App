const express = require('express');
const controller = require('../controllers/rentals.controller');
const { authenticate } = require('../middleware/auth');
const validateId = require('../middleware/validateId');

const router = express.Router();
router.post('/:id/end', authenticate, validateId, controller.end);
router.get('/history', authenticate, controller.history);
module.exports = router;
