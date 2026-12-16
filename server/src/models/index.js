import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
});

const resourceSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  location: { type: String, required: true, trim: true, maxlength: 60 },
  isActive: { type: Boolean, default: true },
});

const bookingSchema = new Schema({
  resource: { type: Schema.Types.ObjectId, ref: 'Resource', required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  hour: { type: Number, required: true },
  status: { type: String, enum: ['active', 'cancelled'], default: 'active' },
}, { timestamps: true });

// The database, not application code, prevents double booking.
// Cancelled bookings are outside the index, so a freed slot can be reused.
bookingSchema.index(
  { resource: 1, date: 1, hour: 1 },
  { unique: true, partialFilterExpression: { status: 'active' } },
);

export const User = model('User', userSchema);
export const Resource = model('Resource', resourceSchema);
export const Booking = model('Booking', bookingSchema);
