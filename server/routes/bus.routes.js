const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
    getAllBuses, getBusById, createBus, updateBus, deleteBus, getBusStudents
} = require('../controllers/bus.controller');

router.use(protect);
router.get('/', getAllBuses);
router.post('/', authorize('ADMIN'), createBus);
router.get('/:id', getBusById);
router.get('/:id/students', authorize('ADMIN', 'DRIVER'), getBusStudents);
router.put('/:id', authorize('ADMIN'), updateBus);
router.delete('/:id', authorize('ADMIN'), deleteBus);

module.exports = router;
