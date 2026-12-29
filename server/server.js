const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const applicationRoutes = require('./routes/applicationRoutes');
const { ApiError, notFound, errorHandler } = require('./middleware/errorMiddleware');

dotenv.config();

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (curl, server-to-server, Supertest)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new ApiError(403, `Origin ${origin} is not allowed by CORS.`));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  const readyState = mongoose.connection.readyState;
  const dbStatusMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(readyState === 1 ? 200 : 503).json({
    success: readyState === 1,
    service: 'applytrack-api',
    database: dbStatusMap[readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/applications', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return next(
      new ApiError(
        503,
        'Database connection unavailable. Check MongoDB connection settings.'
      )
    );
  }
  return next();
}, applicationRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`ApplyTrack API server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Server startup aborted because MongoDB connection failed.');
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
