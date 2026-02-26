const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getAllDrivers, createDriver, updateDriver, deleteDriver, getDriverProfile } = require('../controllers/driver.controller');

router.use(protect);
router.get('/', authorize('ADMIN'), getAllDrivers);
router.post('/', authorize('ADMIN'), createDriver);
router.get('/profile', authorize('DRIVER'), getDriverProfile);
router.put('/:id', authorize('ADMIN'), updateDriver);
router.delete('/:id', authorize('ADMIN'), deleteDriver);

module.exports = router;
