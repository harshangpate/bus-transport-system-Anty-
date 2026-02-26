const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { reportIssue, getIssues, updateIssueStatus } = require('../controllers/issue.controller');

router.use(protect);
router.get('/', authorize('ADMIN'), getIssues);
router.post('/', authorize('DRIVER'), reportIssue);
router.put('/:id', authorize('ADMIN'), updateIssueStatus);

module.exports = router;
