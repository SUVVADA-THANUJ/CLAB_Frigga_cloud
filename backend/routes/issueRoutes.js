const express = require('express');
const { body, validationResult } = require('express-validator');
const issueController = require('../controllers/issueController');
const { authenticate, authorize } = require('../middleware/auth');
const AppError = require('../utils/AppError');

const router = express.Router();
const categories = ['Computer / Hardware', 'Software', 'Internet / Network', 'Projector / Display', 'Electrical', 'Laboratory Equipment', 'Other'];
const statuses = ['Submitted', 'In Progress', 'Resolved'];

function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    next(new AppError(result.array()[0].msg, 400));
    return;
  }
  next();
}

router.use(authenticate);

router.post('/', [
  body('title').trim().notEmpty().withMessage('Issue title is required').isLength({ max: 120 }),
  body('category').isIn(categories).withMessage('Select a valid category'),
  body('location').trim().notEmpty().withMessage('Laboratory or room number is required').isLength({ max: 100 }),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 2000 })
], validate, issueController.createIssue);

router.get('/', issueController.getIssues);
router.get('/:id', issueController.getIssue);
router.patch('/:id/status', authorize('admin'), [
  body('status').isIn(statuses).withMessage('Select a valid issue status'),
  body('resolutionNote').optional({ values: 'falsy' }).isLength({ max: 2000 }).withMessage('Resolution note is too long')
], validate, issueController.updateStatus);

module.exports = router;
