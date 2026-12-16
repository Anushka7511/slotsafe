import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { HttpError } from '../utils.js';

export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Please log in');
  }
  req.user = await User.findById(payload.id);
  if (!req.user) throw new HttpError(401, 'Please log in');
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') throw new HttpError(403, 'Admins only');
  next();
}

export function errorHandler(err, req, res, next) {
  let { status = 500, message } = err;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.code === 11000) {
    status = 409;
    message = err.keyPattern?.email ? 'That email is already registered' : 'This slot was just booked';
  }
  if (status === 500) {
    console.error(err);
    message = 'Something went wrong on the server';
  }
  res.status(status).json({ message });
}
