import { Router } from 'express';
import { Booking, Resource } from '../models/index.js';
import { requireAdmin } from '../middleware/index.js';
import { HOURS, HttpError, assertDate, slotStart } from '../utils.js';

const router = Router();

router.get('/', async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { isActive: true };
  res.json(await Resource.find(filter).sort('name'));
});

router.post('/', requireAdmin, async (req, res) => {
  const { name, location } = req.body ?? {};
  res.status(201).json(await Resource.create({ name, location }));
});

router.patch('/:id', requireAdmin, async (req, res) => {
  const { name, location, isActive } = req.body ?? {};
  const resource = await Resource.findById(req.params.id);
  if (!resource) throw new HttpError(404, 'Resource not found');
  if (name !== undefined) resource.name = name;
  if (location !== undefined) resource.location = location;
  if (isActive !== undefined) resource.isActive = isActive;
  res.json(await resource.save());
});

router.get('/:id/slots', async (req, res) => {
  const { date } = req.query;
  assertDate(date);
  const bookings = await Booking.find({ resource: req.params.id, date, status: 'active' });
  res.json(HOURS.map((hour) => {
    const booking = bookings.find((b) => b.hour === hour);
    let state = 'free';
    if (booking) state = booking.user.equals(req.user._id) ? 'mine' : 'booked';
    else if (slotStart(date, hour) <= new Date()) state = 'past';
    return { hour, state };
  }));
});

export default router;
