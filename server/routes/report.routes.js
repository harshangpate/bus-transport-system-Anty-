const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getDashboardStats, getBusUtilization, getAttendanceReport } = require('../controllers/report.controller');

router.use(protect, authorize('ADMIN'));
router.get('/dashboard', getDashboardStats);
router.get('/bus-utilization', getBusUtilization);
router.get('/attendance', getAttendanceReport);

module.exports = router;
