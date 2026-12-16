import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Resource, User } from './models/index.js';

const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD');
await mongoose.connect(MONGO_URI);

await User.updateOne(
  { email: ADMIN_EMAIL.toLowerCase() },
  { name: 'Admin', role: 'admin', passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10) },
  { upsert: true },
);
for (const [name, location] of [['Meeting Room A', 'First floor'], ['Projector', 'Store room'], ['3D Printer', 'Lab 2']]) {
  await Resource.updateOne({ name }, { name, location }, { upsert: true });
}
console.log('Seeded admin and resources');
await mongoose.disconnect();
