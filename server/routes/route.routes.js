const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getAllRoutes, getRouteById, createRoute, updateRoute, deleteRoute } = require('../controllers/route.controller');

router.use(protect);
router.get('/', getAllRoutes);
router.post('/', authorize('ADMIN'), createRoute);
router.get('/:id', getRouteById);
router.put('/:id', authorize('ADMIN'), updateRoute);
router.delete('/:id', authorize('ADMIN'), deleteRoute);

module.exports = router;
