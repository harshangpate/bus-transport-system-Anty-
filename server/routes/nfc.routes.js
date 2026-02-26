const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { tapCard, assignCard, deactivateCard, getAllCards, simulateTap } = require('../controllers/nfc.controller');

// PUBLIC — NFC reader devices call this (phone has no JWT token)
router.post('/tap', tapCard);

// PROTECTED — Admin only
router.get('/cards', protect, authorize('ADMIN'), getAllCards);
router.post('/cards/assign', protect, authorize('ADMIN'), assignCard);
router.put('/cards/:id/deactivate', protect, authorize('ADMIN'), deactivateCard);
router.post('/simulate', protect, authorize('ADMIN'), simulateTap);

module.exports = router;
