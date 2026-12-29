const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = require('../server');
const connectDB = require('../config/db');
const { Application } = require('../models/Application');

function getTestMongoUri() {
  const baseUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/applytrack';
  const [withoutQuery, query] = baseUri.split('?');
  const dbUri = withoutQuery.replace(/\/([^/]*)$/, '/applytrack_test');
  return query ? `${dbUri}?${query}` : dbUri;
}

describe('ApplyTrack API integration tests', () => {
  before(async () => {
    await connectDB(getTestMongoUri());
  });

  beforeEach(async () => {
    await Application.deleteMany({});
  });

  after(async () => {
    await Application.deleteMany({});
    await mongoose.connection.close();
  });

  it('GET /api/health returns 200 when MongoDB is connected', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, 'connected');
  });

  it('POST /api/applications creates a valid application and GET /api/applications/:id retrieves it', async () => {
    const payload = {
      companyName: 'Frigga Cloud Labs',
      jobRole: 'Software Engineer Intern',
      jobLocation: 'Bengaluru',
      applicationDate: '2026-12-20',
      jobType: 'Internship',
      status: 'Applied',
      jobPostingUrl: 'https://example.com/jobs/swe-intern',
      jobDescription: 'Build full-stack MERN features.',
      notes: 'Applied via career portal',
    };

    const createRes = await request(app).post('/api/applications').send(payload);
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.success, true);
    assert.equal(createRes.body.data.companyName, 'Frigga Cloud Labs');
    assert.ok(createRes.body.data._id);
    assert.ok(createRes.body.data.createdAt);
    assert.ok(createRes.body.data.updatedAt);

    const getRes = await request(app).get(`/api/applications/${createRes.body.data._id}`);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.data.jobRole, 'Software Engineer Intern');
  });

  it('POST /api/applications rejects invalid form payloads with 400', async () => {
    const invalidRes = await request(app).post('/api/applications').send({
      companyName: 'A',
      jobRole: '',
      jobType: 'Contract',
      status: 'Unknown',
      jobPostingUrl: 'not-a-valid-url',
    });

    assert.equal(invalidRes.status, 400);
    assert.equal(invalidRes.body.success, false);
    assert.ok(Array.isArray(invalidRes.body.errors));
    assert.ok(invalidRes.body.errors.length >= 3);
  });

  it('GET /api/applications supports search by company/role, status filter, and date sorting', async () => {
    await Application.create([
      {
        companyName: 'Alpha Systems',
        jobRole: 'Backend Developer',
        jobLocation: 'Pune',
        applicationDate: '2026-12-10',
        jobType: 'Full-time',
        status: 'Interview',
      },
      {
        companyName: 'Beta Cloud',
        jobRole: 'Frontend Intern',
        jobLocation: 'Remote',
        applicationDate: '2026-12-22',
        jobType: 'Internship',
        status: 'Applied',
      },
      {
        companyName: 'Gamma Tech',
        jobRole: 'Backend Engineer',
        jobLocation: 'Hyderabad',
        applicationDate: '2026-12-15',
        jobType: 'Full-time',
        status: 'Selected',
      },
    ]);

    const allDesc = await request(app).get('/api/applications?sort=desc');
    assert.equal(allDesc.status, 200);
    assert.equal(allDesc.body.count, 3);
    assert.equal(allDesc.body.data[0].companyName, 'Beta Cloud');

    const allAsc = await request(app).get('/api/applications?sort=asc');
    assert.equal(allAsc.status, 200);
    assert.equal(allAsc.body.data[0].companyName, 'Alpha Systems');

    const searchCompany = await request(app).get('/api/applications?search=alpha');
    assert.equal(searchCompany.status, 200);
    assert.equal(searchCompany.body.count, 1);
    assert.equal(searchCompany.body.data[0].companyName, 'Alpha Systems');

    const searchRole = await request(app).get('/api/applications?search=Backend');
    assert.equal(searchRole.status, 200);
    assert.equal(searchRole.body.count, 2);

    const statusFilter = await request(app).get('/api/applications?status=Selected');
    assert.equal(statusFilter.status, 200);
    assert.equal(statusFilter.body.count, 1);
    assert.equal(statusFilter.body.data[0].companyName, 'Gamma Tech');

    const badStatus = await request(app).get('/api/applications?status=InvalidStatus');
    assert.equal(badStatus.status, 400);
    assert.equal(badStatus.body.success, false);
  });

  it('PUT /api/applications/:id edits an existing application and validates input', async () => {
    const created = await Application.create({
      companyName: 'Delta Corp',
      jobRole: 'Junior Engineer',
      jobLocation: 'Mumbai',
      applicationDate: '2026-12-18',
      jobType: 'Full-time',
      status: 'Applied',
    });

    const updateRes = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({ status: 'Interview', notes: 'Technical round scheduled' });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.status, 'Interview');
    assert.equal(updateRes.body.data.notes, 'Technical round scheduled');

    const emptyUpdate = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({});
    assert.equal(emptyUpdate.status, 400);
  });

  it('DELETE /api/applications/:id removes an application and subsequent GET returns 404', async () => {
    const created = await Application.create({
      companyName: 'Omega Labs',
      jobRole: 'QA Intern',
      jobLocation: 'Chennai',
      applicationDate: '2026-12-19',
      jobType: 'Internship',
      status: 'Rejected',
    });

    const delRes = await request(app).delete(`/api/applications/${created._id}`);
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.success, true);

    const getRes = await request(app).get(`/api/applications/${created._id}`);
    assert.equal(getRes.status, 404);
    assert.equal(getRes.body.success, false);
  });

  it('GET /api/applications/stats returns accurate database-backed counts', async () => {
    await Application.create([
      {
        companyName: 'Company A',
        jobRole: 'Role A',
        jobLocation: 'Remote',
        applicationDate: new Date(),
        jobType: 'Internship',
        status: 'Applied',
      },
      {
        companyName: 'Company B',
        jobRole: 'Role B',
        jobLocation: 'Bengaluru',
        applicationDate: new Date(),
        jobType: 'Full-time',
        status: 'Interview',
      },
      {
        companyName: 'Company C',
        jobRole: 'Role C',
        jobLocation: 'Delhi',
        applicationDate: new Date(),
        jobType: 'Part-time',
        status: 'Selected',
      },
    ]);

    const statsRes = await request(app).get('/api/applications/stats');
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.data.total, 3);
    assert.equal(statsRes.body.data.byStatus.Applied, 1);
    assert.equal(statsRes.body.data.byStatus.Interview, 1);
    assert.equal(statsRes.body.data.byStatus.Selected, 1);
    assert.equal(statsRes.body.data.byStatus.Rejected, 0);
    assert.equal(statsRes.body.data.recentApplications.length, 3);
  });

  it('Handles invalid MongoDB ObjectIds, missing records, and unknown routes cleanly', async () => {
    const invalidIdRes = await request(app).get('/api/applications/invalid-id-123');
    assert.equal(invalidIdRes.status, 400);
    assert.equal(invalidIdRes.body.success, false);

    const validMissingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app).put(`/api/applications/${validMissingId}`).send({
      status: 'Interview',
    });
    assert.equal(notFoundRes.status, 404);
    assert.equal(notFoundRes.body.success, false);

    const unknownRoute = await request(app).get('/api/unknown-endpoint');
    assert.equal(unknownRoute.status, 404);
    assert.equal(unknownRoute.body.success, false);
  });
});
