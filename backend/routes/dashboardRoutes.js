const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/student', authenticate, authorize('student'), dashboardController.studentDashboard);
router.get('/admin', authenticate, authorize('admin'), dashboardController.adminDashboard);

module.exports = router;
