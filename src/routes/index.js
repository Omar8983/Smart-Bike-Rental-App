const express = require('express');
const auth = require('./auth.routes');
const users = require('./users.routes');
const stations = require('./stations.routes');
const bikes = require('./bikes.routes');
const rentals = require('./rentals.routes');
const reports = require('./reports.routes');
const pricing = require('./pricing.routes');

const router = express.Router();
router.use('/auth', auth);
router.use('/users', users);
router.use('/stations', stations);
router.use('/bikes', bikes);
router.use('/rentals', rentals);
router.use('/pricing-plans', pricing);
router.use('/', reports);
module.exports = router;
