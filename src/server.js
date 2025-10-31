const express = require('express');
const dotenv = require('dotenv');
const { connectToDatabase } = require('./db');
const Booking = require('./models/Booking');

const app = express();
dotenv.config();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

// MongoDB connection
connectToDatabase(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'Synergia Event Booking API' });
});

// 1) Get all bookings with optional pagination and basic filters
app.get('/api/bookings', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, event, email } = req.query;
    const numericPage = Math.max(1, Number(page) || 1);
    const numericLimit = Math.min(100, Math.max(1, Number(limit) || 20));

    const filter = {};
    if (event) filter.event = String(event);
    if (email) filter.email = String(email).toLowerCase();

    const [data, total] = await Promise.all([
      Booking.find(filter)
        .sort({ createdAt: -1 })
        .skip((numericPage - 1) * numericLimit)
        .limit(numericLimit),
      Booking.countDocuments(filter),
    ]);

    res.json({
      total,
      page: numericPage,
      limit: numericLimit,
      data,
    });
  } catch (err) {
    next(err);
  }
});

// 2) Create a new booking
app.post('/api/bookings', async (req, res, next) => {
  try {
    const { name, email, event, ticketType } = req.body || {};

    if (!name || !email || !event) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'name, email, and event are required',
      });
    }

    const booking = await Booking.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      event: String(event).trim(),
      ticketType: ticketType ? String(ticketType).trim() : undefined,
    });

    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
});

// 3) Get booking by ID
app.get('/api/bookings/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ error: 'NotFound', message: 'Booking not found' });
    }
    res.json(booking);
  } catch (err) {
    // Mongoose cast error -> invalid ObjectId
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'BadRequest', message: 'Invalid booking id' });
    }
    next(err);
  }
});

// 4) Update participant details
app.put('/api/bookings/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, event, ticketType } = req.body || {};
    if (name === undefined && email === undefined && event === undefined && ticketType === undefined) {
      return res.status(400).json({ error: 'ValidationError', message: 'Provide at least one field to update' });
    }

    const update = {};
    if (name !== undefined) update.name = String(name).trim();
    if (email !== undefined) update.email = String(email).trim().toLowerCase();
    if (event !== undefined) update.event = event ? String(event).trim() : undefined;
    if (ticketType !== undefined) update.ticketType = ticketType ? String(ticketType).trim() : undefined;

    const updated = await Booking.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!updated) {
      return res.status(404).json({ error: 'NotFound', message: 'Booking not found' });
    }
    res.json(updated);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'BadRequest', message: 'Invalid booking id' });
    }
    next(err);
  }
});

// 5) Cancel a booking
app.delete('/api/bookings/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const removed = await Booking.findByIdAndDelete(id);
    if (!removed) {
      return res.status(404).json({ error: 'NotFound', message: 'Booking not found' });
    }
    res.json({ message: 'Booking cancelled', data: removed });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'BadRequest', message: 'Invalid booking id' });
    }
    next(err);
  }
});

// 6) Search booking by email
app.get('/api/bookings/search', async (req, res, next) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ error: 'ValidationError', message: 'email query parameter is required' });
    }
    const results = await Booking.find({ email: String(email).toLowerCase() }).sort({ createdAt: -1 });
    res.json({ total: results.length, data: results });
  } catch (err) {
    next(err);
  }
});

// 7) Filter by event
app.get('/api/bookings/filter', async (req, res, next) => {
  try {
    const { event } = req.query;
    if (!event) {
      return res.status(400).json({ error: 'ValidationError', message: 'event query parameter is required' });
    }
    const results = await Booking.find({ event: String(event) }).sort({ createdAt: -1 });
    res.json({ total: results.length, data: results });
  } catch (err) {
    next(err);
  }
});

// Global error handler (fallback)
// Note: Express 5 default error signature
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: 'ValidationError', message: err.message });
  }
  res.status(500).json({ error: 'InternalServerError' });
});

app.listen(PORT, () => {
  console.log(`Synergia Event Booking API listening on port ${PORT}`);
});


