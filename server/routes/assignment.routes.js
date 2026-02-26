const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { assignStudentToBus, updateAssignment, removeAssignment, getAssignments } = require('../controllers/assignment.controller');

router.use(protect);
router.get('/', authorize('ADMIN'), getAssignments);
router.post('/', authorize('ADMIN'), assignStudentToBus);
router.put('/:id', authorize('ADMIN'), updateAssignment);
router.delete('/:id', authorize('ADMIN'), removeAssignment);

module.exports = router;
