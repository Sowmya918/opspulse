const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const path = require('path');
const app = require('../src/app');

let mongo;
beforeAll(async () => {
  process.env.MONGOMS_DOWNLOAD_DIR = path.join(__dirname, '..', '.cache', 'mongodb-binaries');
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterEach(async () => { await mongoose.connection.dropDatabase(); });
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });

const sample = { title: 'API latency spike', service: 'auth-api', severity: 'P1' };
describe('incidents API', () => {
  test('creates an incident and rejects invalid payload', async () => {
    const created = await request(app).post('/api/incidents').send(sample);
    expect(created.status).toBe(201); expect(created.body.data.status).toBe('Open');
    expect((await request(app).post('/api/incidents').send({ service: 'x' })).status).toBe(400);
  });
  test('lists and filters by status, severity, and search', async () => {
    await request(app).post('/api/incidents').send(sample);
    await request(app).post('/api/incidents').send({ ...sample, title: 'Queue backlog', service: 'payments', severity: 'P2', status: 'Investigating' });
    expect((await request(app).get('/api/incidents?status=Open')).body.data).toHaveLength(1);
    expect((await request(app).get('/api/incidents?severity=P2')).body.data).toHaveLength(1);
    expect((await request(app).get('/api/incidents?q=AUTH')).body.data).toHaveLength(1);
  });
  test('aggregates stats', async () => {
    await request(app).post('/api/incidents').send(sample);
    await request(app).post('/api/incidents').send({ ...sample, status: 'Investigating', severity: 'P2' });
    await request(app).post('/api/incidents').send({ ...sample, status: 'Resolved' });
    expect((await request(app).get('/api/incidents/stats')).body.data).toEqual({ total: 3, open: 1, investigating: 1, resolved: 1, criticalOpen: 1 });
  });
  test('updates status and resolution, handles ids, and deletes', async () => {
    const { body } = await request(app).post('/api/incidents').send(sample);
    const id = body.data._id;
    const updated = await request(app).patch(`/api/incidents/${id}`).send({ status: 'Resolved', resolutionSteps: 'Restarted service' });
    expect(updated.status).toBe(200); expect(updated.body.data.resolutionSteps).toBe('Restarted service');
    expect((await request(app).get('/api/incidents/not-an-id')).status).toBe(400);
    expect((await request(app).get(`/api/incidents/${new mongoose.Types.ObjectId()}`)).status).toBe(404);
    expect((await request(app).delete(`/api/incidents/${id}`)).body.message).toBe('Incident deleted');
  });
});
