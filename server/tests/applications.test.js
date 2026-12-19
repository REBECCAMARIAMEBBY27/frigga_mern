const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongo;
const api = () => request(app);
const valid = { company: 'Frigga Cloud', role: 'Software Developer Intern' };

before(async () => {
  // A temporary database: tests never touch your real data.
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});
beforeEach(() => mongoose.connection.db.dropDatabase());

test('creates an application with a starting history entry', async () => {
  const res = await api().post('/api/applications').send(valid).expect(201);
  assert.equal(res.body.status, 'Applied');
  assert.equal(res.body.history.length, 1);
});

test('rejects missing fields and bad links', async () => {
  const res = await api().post('/api/applications').send({ link: 'abc' }).expect(400);
  assert.match(res.body.message, /Company is required/);
  assert.match(res.body.message, /Link must start/);
});

test('rejects null status on create and update without changing history', async () => {
  await api().post('/api/applications').send({ ...valid, status: null }).expect(400);

  const { body } = await api().post('/api/applications').send(valid).expect(201);
  const url = `/api/applications/${body._id}`;
  await api().patch(url).send({ status: null }).expect(400);

  const unchanged = await api().get(url).expect(200);
  assert.equal(unchanged.body.status, 'Applied');
  assert.equal(unchanged.body.history.length, 1);
  assert.equal(unchanged.body.history[0].status, 'Applied');
});

test('rejects non-object JSON request bodies on create and update', async () => {
  const { body } = await api().post('/api/applications').send(valid).expect(201);
  const url = `/api/applications/${body._id}`;
  const invalidBodies = ['null', '"not an object"', '42', '[]'];

  for (const invalidBody of invalidBodies) {
    await api()
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .send(invalidBody)
      .expect(400);
    await api()
      .patch(url)
      .set('Content-Type', 'application/json')
      .send(invalidBody)
      .expect(400);
  }
});

test('adds history only when the status changes', async () => {
  const { body } = await api().post('/api/applications').send(valid);
  const url = `/api/applications/${body._id}`;
  const noted = await api().patch(url).send({ notes: 'Sent resume' }).expect(200);
  assert.equal(noted.body.history.length, 1);
  const moved = await api().patch(url).send({ status: 'Assessment' }).expect(200);
  assert.equal(moved.body.history.length, 2);
});

test('filters by status and search text', async () => {
  await api().post('/api/applications').send(valid);
  await api().post('/api/applications').send({ company: 'Acme', role: 'Tester', status: 'Interview' });
  const byStatus = await api().get('/api/applications?status=Interview').expect(200);
  assert.deepEqual(byStatus.body.map((a) => a.company), ['Acme']);
  const bySearch = await api().get('/api/applications?search=frig').expect(200);
  assert.deepEqual(bySearch.body.map((a) => a.company), ['Frigga Cloud']);
  await api().get('/api/applications?search=(').expect(200);
});

test('stats counts statuses and lists deadlines due soon', async () => {
  const inDays = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  await api().post('/api/applications').send({ ...valid, deadline: inDays(3) });
  await api().post('/api/applications').send({ ...valid, deadline: inDays(30) });
  const res = await api().get('/api/applications/stats').expect(200);
  assert.equal(res.body.total, 2);
  assert.equal(res.body.byStatus.Applied, 2);
  assert.equal(res.body.upcoming.length, 1);
});

test('handles bad ids, missing records and deletion', async () => {
  await api().get('/api/applications/123').expect(400);
  await api().get(`/api/applications/${new mongoose.Types.ObjectId()}`).expect(404);
  const { body } = await api().post('/api/applications').send(valid);
  await api().delete(`/api/applications/${body._id}`).expect(204);
  await api().get(`/api/applications/${body._id}`).expect(404);
});
