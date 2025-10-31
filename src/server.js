const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory data store
/**
 * Booking shape:
 * {
 *   id: number,
 *   name: string,
 *   email: string,
 *   event?: string,
 *   ticketType?: string
 * }
 */
const bookings = [];
let nextId = 1;

app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'Synergia Event Booking API' });
});

// 1) Get all bookings
app.get('/api/bookings', (req, res) => {
  res.json({ total: bookings.length, data: bookings });
});

// 2) Create a new booking
app.post('/api/bookings', (req, res) => {
  const { name, email, event, ticketType } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({
      error: 'ValidationError',
      message: 'name and email are required',
    });
  }

  const newBooking = {
    id: nextId++,
    name: String(name).trim(),
    email: String(email).trim(),
    event: event ? String(event).trim() : undefined,
    ticketType: ticketType ? String(ticketType).trim() : undefined,
  };

  bookings.push(newBooking);
  res.status(201).json(newBooking);
});

// 3) Get booking by ID
app.get('/api/bookings/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'BadRequest', message: 'id must be a positive integer' });
  }

  const booking = bookings.find((b) => b.id === id);
  if (!booking) {
    return res.status(404).json({ error: 'NotFound', message: 'Booking not found' });
  }
  res.json(booking);
});

// 4) Update participant details
app.put('/api/bookings/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'BadRequest', message: 'id must be a positive integer' });
  }

  const bookingIndex = bookings.findIndex((b) => b.id === id);
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'NotFound', message: 'Booking not found' });
  }

  const { name, email, event, ticketType } = req.body || {};
  if (!name && !email && !event && !ticketType) {
    return res.status(400).json({ error: 'ValidationError', message: 'Provide at least one field to update' });
  }

  const current = bookings[bookingIndex];
  const updated = {
    ...current,
    ...(name !== undefined ? { name: String(name).trim() } : {}),
    ...(email !== undefined ? { email: String(email).trim() } : {}),
    ...(event !== undefined ? { event: event ? String(event).trim() : undefined } : {}),
    ...(ticketType !== undefined ? { ticketType: ticketType ? String(ticketType).trim() : undefined } : {}),
  };

  bookings[bookingIndex] = updated;
  res.json(updated);
});

// 5) Cancel a booking
app.delete('/api/bookings/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'BadRequest', message: 'id must be a positive integer' });
  }

  const bookingIndex = bookings.findIndex((b) => b.id === id);
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'NotFound', message: 'Booking not found' });
  }

  const [removed] = bookings.splice(bookingIndex, 1);
  res.json({ message: 'Booking cancelled', data: removed });
});

// Global error handler (fallback)
// Note: Express 5 default error signature
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Avoid leaking internals
  console.error(err); // Visible in server logs
  res.status(500).json({ error: 'InternalServerError' });
});

app.listen(PORT, () => {
  console.log(`Synergia Event Booking API listening on port ${PORT}`);
});


