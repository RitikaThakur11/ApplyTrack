const mongoose = require('mongoose');

const JOB_TYPES = ['Internship', 'Full-time', 'Part-time'];
const APPLICATION_STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

function validateOptionalUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const applicationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required.'],
      trim: true,
      minlength: [2, 'Company name must be at least 2 characters.'],
      maxlength: [100, 'Company name cannot exceed 100 characters.'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required.'],
      trim: true,
      minlength: [2, 'Job role must be at least 2 characters.'],
      maxlength: [120, 'Job role cannot exceed 120 characters.'],
    },
    jobLocation: {
      type: String,
      required: [true, 'Job location is required.'],
      trim: true,
      minlength: [1, 'Job location is required.'],
      maxlength: [100, 'Job location cannot exceed 100 characters.'],
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required.'],
      default: Date.now,
    },
    jobType: {
      type: String,
      required: [true, 'Job type is required.'],
      enum: {
        values: JOB_TYPES,
        message: `Job type must be one of: ${JOB_TYPES.join(', ')}.`,
      },
    },
    status: {
      type: String,
      required: [true, 'Application status is required.'],
      enum: {
        values: APPLICATION_STATUSES,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`,
      },
      default: 'Applied',
    },
    jobDescription: {
      type: String,
      trim: true,
      maxlength: [3000, 'Job description cannot exceed 3000 characters.'],
      default: '',
    },
    jobPostingUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job posting URL cannot exceed 500 characters.'],
      default: '',
      validate: {
        validator: validateOptionalUrl,
        message: 'Job posting URL must be a valid http:// or https:// URL.',
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters.'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ companyName: 'text', jobRole: 'text' });
applicationSchema.index({ status: 1, applicationDate: -1 });

const Application = mongoose.model('Application', applicationSchema);

module.exports = {
  Application,
  JOB_TYPES,
  APPLICATION_STATUSES,
};
