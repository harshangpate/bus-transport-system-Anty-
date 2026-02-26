const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
    getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent, getStudentProfile
} = require('../controllers/student.controller');

router.use(protect);
router.get('/', authorize('ADMIN'), getAllStudents);
router.post('/', authorize('ADMIN'), createStudent);
router.get('/profile', authorize('STUDENT'), getStudentProfile);
router.get('/:id', authorize('ADMIN'), getStudentById);
router.put('/:id', authorize('ADMIN'), updateStudent);
router.delete('/:id', authorize('ADMIN'), deleteStudent);

module.exports = router;
