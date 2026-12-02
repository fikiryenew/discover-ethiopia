// Configures Express middleware, routes, and error handlers
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const { sendSuccess } = require('./utils/response');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

// 1. Security headers & CORS
app.use(helmet());
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true
  })
);

// 2. Rate limiting (protects against spam / brute force)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api', limiter);

// 3. Body parsing & request logging
app.use(express.json({ limit: '1mb' }));
if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

// 4. Health check endpoint
app.get('/api/v1/health', (req, res) => {
  return sendSuccess(res, {
    status: 'ok',
    service: 'Discover Ethiopia API',
    version: 'v1',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString()
  });
});

// 5. 404 & global error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;