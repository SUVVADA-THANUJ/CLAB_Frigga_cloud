const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../app');
const User = require('../models/User');
const Issue = require('../models/Issue');

let mongo;
let studentToken;
let secondStudentToken;
let adminToken;
let studentIssueId;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret-for-campus-issue-tracker';
  process.env.NODE_ENV = 'test';
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());

  const student = await User.create({
    name: 'Test Student',
    email: 'student@example.com',
    password: await bcrypt.hash('Password123!', 12),
    role: 'student'
  });
  const secondStudent = await User.create({
    name: 'Second Student',
    email: 'second@example.com',
    password: await bcrypt.hash('Password123!', 12),
    role: 'student'
  });
  await User.create({
    name: 'Test Admin',
    email: 'admin@example.com',
    password: await bcrypt.hash('Password123!', 12),
    role: 'admin'
  });

  const studentLogin = await request(app).post('/api/auth/login').send({
    email: 'student@example.com',
    password: 'Password123!'
  });
  studentToken = studentLogin.body.data.token;

  const secondLogin = await request(app).post('/api/auth/login').send({
    email: 'second@example.com',
    password: 'Password123!'
  });
  secondStudentToken = secondLogin.body.data.token;

  const adminLogin = await request(app).post('/api/auth/login').send({
    email: 'admin@example.com',
    password: 'Password123!'
  });
  adminToken = adminLogin.body.data.token;

  void student;
  void secondStudent;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

afterEach(async () => {
  await Issue.deleteMany({});
});

test('register creates only student accounts and duplicate registration is rejected', async () => {
  const registered = await request(app).post('/api/auth/register').send({
    name: 'New Student',
    email: 'new@example.com',
    password: 'Password123!'
  });
  expect(registered.status).toBe(201);
  expect(registered.body.data.user.role).toBe('student');

  const duplicate = await request(app).post('/api/auth/register').send({
    name: 'Duplicate',
    email: 'new@example.com',
    password: 'Password123!'
  });
  expect(duplicate.status).toBe(409);
});

test('invalid login is rejected', async () => {
  const response = await request(app).post('/api/auth/login').send({
    email: 'student@example.com',
    password: 'wrong-password'
  });
  expect(response.status).toBe(401);
});

test('students cannot view or update another student issue', async () => {
  const created = await request(app)
    .post('/api/issues')
    .set('Authorization', `Bearer ${studentToken}`)
    .send({
      title: 'Projector not working',
      category: 'Projector / Display',
      location: 'Lab 2',
      description: 'The projector does not display an image.'
    });
  expect(created.status).toBe(201);
  studentIssueId = created.body.data._id;

  const foreignView = await request(app)
    .get(`/api/issues/${studentIssueId}`)
    .set('Authorization', `Bearer ${secondStudentToken}`);
  expect(foreignView.status).toBe(403);

  const foreignUpdate = await request(app)
    .patch(`/api/issues/${studentIssueId}/status`)
    .set('Authorization', `Bearer ${secondStudentToken}`)
    .send({ status: 'Resolved', resolutionNote: 'Replaced' });
  expect(foreignUpdate.status).toBe(403);
});

test('administrator can update status and invalid status is rejected', async () => {
  const created = await request(app)
    .post('/api/issues')
    .set('Authorization', `Bearer ${studentToken}`)
    .send({
      title: 'Network cable loose',
      category: 'Internet / Network',
      location: 'Lab 1',
      description: 'The wired network connection is intermittent.'
    });
  studentIssueId = created.body.data._id;

  const invalid = await request(app)
    .patch(`/api/issues/${studentIssueId}/status`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'Closed' });
  expect(invalid.status).toBe(400);

  const updated = await request(app)
    .patch(`/api/issues/${studentIssueId}/status`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'Resolved', resolutionNote: 'Cable replaced and tested.' });
  expect(updated.status).toBe(200);
  expect(updated.body.data.status).toBe('Resolved');
  expect(updated.body.data.resolutionNote).toBe('Cable replaced and tested.');
});
