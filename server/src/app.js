import express from 'express';
import cors from 'cors';
import auth from './routes/auth.js';
import resources from './routes/resources.js';
import bookings from './routes/bookings.js';
import { errorHandler, requireAuth } from './middleware/index.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ?? 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));
app.use('/api/auth', auth);
app.use('/api/resources', requireAuth, resources);
app.use('/api/bookings', requireAuth, bookings);
app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorHandler);

export default app;
