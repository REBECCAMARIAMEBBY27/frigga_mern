const mongoose = require('mongoose');

const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

// One entry each time the status changes, so the user can see the timeline.
const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    company: { type: String, required: [true, 'Company is required'], trim: true, maxlength: 100 },
    role: { type: String, required: [true, 'Role is required'], trim: true, maxlength: 100 },
    status: { type: String, enum: STATUSES, required: true, default: 'Applied' },
    deadline: { type: Date, default: null },
    link: {
      type: String,
      trim: true,
      default: '',
      match: [/^$|^https?:\/\/\S+$/, 'Link must start with http:// or https://'],
    },
    notes: { type: String, trim: true, default: '', maxlength: 1000 },
    history: [historySchema],
  },
  { timestamps: true } // adds createdAt and updatedAt
);

// Record the starting status, and every later change.
applicationSchema.pre('save', function () {
  if (this.isNew || this.isModified('status')) {
    this.history.push({ status: this.status });
  }
});

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUSES = STATUSES;
