export const OPENING_HOUR = 9;
export const CLOSING_HOUR = 18;
export const HOURS = Array.from({ length: CLOSING_HOUR - OPENING_HOUR }, (_, i) => OPENING_HOUR + i);

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** All slots are in India time, wherever the server runs. */
export const slotStart = (date, hour) =>
  new Date(`${date}T${String(hour).padStart(2, '0')}:00:00+05:30`);

export function assertDate(date) {
  const valid = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    && !Number.isNaN(Date.parse(date))
    && new Date(date).toISOString().startsWith(date);
  if (!valid) throw new HttpError(400, 'Enter a valid date (YYYY-MM-DD)');
}
