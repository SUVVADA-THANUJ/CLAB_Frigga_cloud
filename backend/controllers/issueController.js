const mongoose = require('mongoose');
const Issue = require('../models/Issue');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.createIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.create({
    title: req.body.title,
    category: req.body.category,
    location: req.body.location,
    description: req.body.description,
    reportedBy: req.user._id
  });

  await issue.populate('reportedBy', 'name email');
  res.status(201).json({ success: true, data: issue });
});

exports.getIssues = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'student') {
    filter.reportedBy = req.user._id;
  }
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) {
    filter.$or = [
      { title: { $regex: req.query.search, $options: 'i' } },
      { location: { $regex: req.query.search, $options: 'i' } }
    ];
  }

  const issues = await Issue.find(filter)
    .populate('reportedBy', 'name email')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: issues });
});

exports.getIssue = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid issue identifier', 400);
  }

  const issue = await Issue.findById(req.params.id).populate('reportedBy', 'name email');
  if (!issue) throw new AppError('Issue not found', 404);
  if (req.user.role === 'student' && issue.reportedBy._id.toString() !== req.user._id.toString()) {
    throw new AppError('You do not have permission to view this issue', 403);
  }

  res.json({ success: true, data: issue });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid issue identifier', 400);
  }

  const issue = await Issue.findById(req.params.id);
  if (!issue) throw new AppError('Issue not found', 404);

  issue.status = req.body.status;
  if (typeof req.body.resolutionNote === 'string') {
    issue.resolutionNote = req.body.resolutionNote;
  }
  await issue.save();
  await issue.populate('reportedBy', 'name email');

  res.json({ success: true, data: issue });
});
