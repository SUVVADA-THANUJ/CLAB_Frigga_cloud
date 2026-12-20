const Issue = require('../models/Issue');
const asyncHandler = require('../utils/asyncHandler');

exports.studentDashboard = asyncHandler(async (req, res) => {
  const filter = { reportedBy: req.user._id };
  const [total, submitted, inProgress, resolved, recent] = await Promise.all([
    Issue.countDocuments(filter),
    Issue.countDocuments({ ...filter, status: 'Submitted' }),
    Issue.countDocuments({ ...filter, status: 'In Progress' }),
    Issue.countDocuments({ ...filter, status: 'Resolved' }),
    Issue.find(filter).populate('reportedBy', 'name email').sort({ createdAt: -1 }).limit(5)
  ]);

  res.json({
    success: true,
    data: {
      counts: { total, submitted, inProgress, resolved },
      recent
    }
  });
});

exports.adminDashboard = asyncHandler(async (req, res) => {
  const [total, submitted, inProgress, resolved, recent] = await Promise.all([
    Issue.countDocuments(),
    Issue.countDocuments({ status: 'Submitted' }),
    Issue.countDocuments({ status: 'In Progress' }),
    Issue.countDocuments({ status: 'Resolved' }),
    Issue.find().populate('reportedBy', 'name email').sort({ createdAt: -1 }).limit(10)
  ]);

  res.json({
    success: true,
    data: {
      counts: { total, submitted, inProgress, resolved },
      recent
    }
  });
});
