const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getDailyAttendance, getStudentAttendance, getAttendanceSummary } = require('../controllers/attendance.controller');

router.use(protect);
router.get('/daily', authorize('ADMIN', 'DRIVER'), getDailyAttendance);
router.get('/student/:studentId', getStudentAttendance);
router.get('/summary', authorize('ADMIN'), getAttendanceSummary);

module.exports = router;
