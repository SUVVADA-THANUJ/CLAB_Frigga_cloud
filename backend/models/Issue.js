const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: {
      type: String,
      required: true,
      enum: ['Computer / Hardware', 'Software', 'Internet / Network', 'Projector / Display', 'Electrical', 'Laboratory Equipment', 'Other']
    },
    location: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['Submitted', 'In Progress', 'Resolved'], default: 'Submitted', required: true, index: true },
    resolutionNote: { type: String, trim: true, maxlength: 2000, default: '' }
  },
  { timestamps: true }
);

issueSchema.index({ title: 'text', location: 'text' });
issueSchema.index({ category: 1, status: 1 });

module.exports = mongoose.model('Issue', issueSchema);
