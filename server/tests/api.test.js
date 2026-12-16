import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import { Booking, Resource, User } from '../src/models/index.js';

process.env.JWT_SECRET = 'test-secret';
const date = '2099-01-15';
let alice, bob, room;

const register = async (email) => (await request(app).post('/api/auth/register')
  .send({ name: 'Test', email, password: 'password123', role: 'admin' })).body;
const book = (who, body = {}) => request(app).post('/api/bookings')
  .set('Authorization', `Bearer ${who.token}`)
  .send({ resourceId: room.id, date, hour: 10, ...body });

before(async () => {
  // Uses its own database, which is dropped before and after the run.
  await mongoose.connect(process.env.TEST_MONGO_URI ?? 'mongodb://127.0.0.1:27017/slotsafe_test');
  await mongoose.connection.dropDatabase();
  await Promise.all([User.init(), Booking.init()]);
  alice = await register('alice@test.com');
  bob = await register('bob@test.com');
  room = await Resource.create({ name: 'Room', location: 'Floor 1' });
});
after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('registration cannot create an admin', () => assert.equal(alice.user.role, 'user'));

test('simultaneous requests: exactly one wins', async () => {
  const results = await Promise.all([book(alice), book(bob)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
});

test('a cancelled slot can be booked again', async () => {
  const first = await book(alice, { hour: 11 });
  await request(app).patch(`/api/bookings/${first.body._id}/cancel`)
    .set('Authorization', `Bearer ${alice.token}`).expect(200);
  assert.equal((await book(bob, { hour: 11 })).status, 201);
});

test("a user cannot cancel someone else's booking", async () => {
  const mine = await book(alice, { hour: 12 });
  await request(app).patch(`/api/bookings/${mine.body._id}/cancel`)
    .set('Authorization', `Bearer ${bob.token}`).expect(403);
});

test('invalid input is rejected', async () => {
  for (const body of [{ date: '2020-01-01' }, { date: '2099-02-30' }, { hour: 8 }, { hour: '10' }]) {
    assert.equal((await book(alice, body)).status, 400, JSON.stringify(body));
  }
  assert.equal((await book(alice, { resourceId: 'bad-id' })).status, 400);
});

test('protected routes check login and role', async () => {
  await request(app).get('/api/resources').expect(401);
  await request(app).get('/api/bookings').set('Authorization', `Bearer ${alice.token}`).expect(403);
});

test('duplicate email returns 409', async () => {
  await request(app).post('/api/auth/register')
    .send({ name: 'A', email: 'alice@test.com', password: 'password123' }).expect(409);
});
