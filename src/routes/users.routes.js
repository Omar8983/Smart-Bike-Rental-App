const express = require('express');
const controller = require('../controllers/users.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);
router.get('/me', controller.me);
router.patch('/me', controller.updateMe);
router.get('/me/stats', controller.stats);
module.exports = router;
