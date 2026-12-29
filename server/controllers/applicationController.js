const mongoose = require('mongoose');
const {
  Application,
  JOB_TYPES,
  APPLICATION_STATUSES,
} = require('../models/Application');
const { ApiError } = require('../middleware/errorMiddleware');

const ALLOWED_FIELDS = [
  'companyName',
  'jobRole',
  'jobLocation',
  'applicationDate',
  'jobType',
  'status',
  'jobDescription',
  'jobPostingUrl',
  'notes',
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pickApplicationFields(body = {}) {
  const payload = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }
  return payload;
}

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid application ID format.');
  }
}

async function getApplications(req, res, next) {
  try {
    const { search, status, sort = 'desc' } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      if (!APPLICATION_STATUSES.includes(status)) {
        throw new ApiError(
          400,
          `Invalid status filter. Allowed values: ${APPLICATION_STATUSES.join(', ')}.`
        );
      }
      filter.status = status;
    }

    if (search && search.trim()) {
      const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ companyName: safePattern }, { jobRole: safePattern }];
    }

    const sortDirection = sort === 'asc' ? 1 : -1;

    const applications = await Application.find(filter)
      .sort({ applicationDate: sortDirection, createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
}

async function getApplicationStats(req, res, next) {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [statusAgg, jobTypeAgg, recentApplications, recentCount] =
      await Promise.all([
        Application.aggregate([
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Application.aggregate([
          { $group: { _id: '$jobType', count: { $sum: 1 } } },
        ]),
        Application.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
        Application.countDocuments({
          applicationDate: { $gte: thirtyDaysAgo },
        }),
      ]);

    const byStatus = Object.fromEntries(
      APPLICATION_STATUSES.map((status) => [status, 0])
    );
    let total = 0;

    for (const row of statusAgg) {
      if (row._id in byStatus) {
        byStatus[row._id] = row.count;
      }
      total += row.count;
    }

    const byJobType = Object.fromEntries(
      JOB_TYPES.map((jobType) => [jobType, 0])
    );
    for (const row of jobTypeAgg) {
      if (row._id in byJobType) {
        byJobType[row._id] = row.count;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        total,
        byStatus,
        byJobType,
        recentCount,
        recentApplications,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getApplicationById(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id);

    const application = await Application.findById(id).lean();
    if (!application) {
      throw new ApiError(404, 'Job application not found.');
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
}

async function createApplication(req, res, next) {
  try {
    const payload = pickApplicationFields(req.body);
    const created = await Application.create(payload);

    res.status(201).json({
      success: true,
      message: 'Job application created successfully.',
      data: created,
    });
  } catch (error) {
    next(error);
  }
}

async function updateApplication(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id);

    const payload = pickApplicationFields(req.body);
    if (Object.keys(payload).length === 0) {
      throw new ApiError(400, 'No valid fields provided for update.');
    }

    const updated = await Application.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      throw new ApiError(404, 'Job application not found.');
    }

    res.status(200).json({
      success: true,
      message: 'Job application updated successfully.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteApplication(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id);

    const deleted = await Application.findByIdAndDelete(id);
    if (!deleted) {
      throw new ApiError(404, 'Job application not found.');
    }

    res.status(200).json({
      success: true,
      message: 'Job application deleted successfully.',
      data: { id: deleted._id },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getApplications,
  getApplicationStats,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
};
