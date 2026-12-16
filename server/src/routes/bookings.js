import { Router } from 'express';
import { Booking, Resource } from '../models/index.js';
import { requireAdmin } from '../middleware/index.js';
import { HOURS, HttpError, assertDate, slotStart } from '../utils.js';

const router = Router();
const list = (filter) => Booking.find(filter)
  .populate('resource', 'name location')
  .populate('user', 'name')
  .sort({ date: -1, hour: -1 });

router.post('/', async (req, res) => {
  const { resourceId, date, hour } = req.body ?? {};
  assertDate(date);
  if (!HOURS.includes(hour)) throw new HttpError(400, 'Choose an hour between 9:00 and 17:00');
  if (slotStart(date, hour) <= new Date()) throw new HttpError(400, 'That slot is in the past');
  const resource = await Resource.findOne({ _id: resourceId, isActive: true });
  if (!resource) throw new HttpError(404, 'Resource is not available');
  // No "is it free?" check: the unique index rejects duplicates atomically.
  res.status(201).json(await Booking.create({ resource: resource._id, user: req.user._id, date, hour }));
});

router.get('/mine', async (req, res) => res.json(await list({ user: req.user._id })));

router.get('/', requireAdmin, async (req, res) => res.json(await list({})));

router.patch('/:id/cancel', async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new HttpError(404, 'Booking not found');
  if (req.user.role !== 'admin' && !booking.user.equals(req.user._id)) {
    throw new HttpError(403, 'You can only cancel your own booking');
  }
  if (booking.status === 'cancelled') throw new HttpError(400, 'Already cancelled');
  if (slotStart(booking.date, booking.hour) <= new Date()) {
    throw new HttpError(400, 'Past bookings cannot be cancelled');
  }
  booking.status = 'cancelled';
  res.json(await booking.save());
});

export default router;
