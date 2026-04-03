const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const { connect } = require('./config/db');
const requestLogger = require('./middlewares/requestLogger');
const errorHandler = require('./middlewares/errorHandler');
const uploadRoutes = require('./routes/upload');
const dataRoutes = require('./routes/data');
const analyzeRoutes = require('./routes/analyze');
const healthRoutes = require('./routes/health');

const app = express();

// --- Global Middleware ---
app.use(cors({
  origin: config.corsOrigins === '*' ? '*' : config.corsOrigins.split(','),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(requestLogger);

// Rate limiter
const limiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later' },
});
app.use(limiter);

// --- Routes ---
app.use('/api/v1/upload', uploadRoutes);
app.use('/api/v1/data', dataRoutes);
app.use('/api/v1/analyze', analyzeRoutes);
app.use('/api/health', healthRoutes);

// Root
app.get('/api/', (req, res) => {
  res.json({ success: true, message: 'GlowOps API v1 running' });
});
app.get('/api/v1', (req, res) => {
  res.json({ success: true, message: 'GlowOps API v1 running' });
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.url} not found` });
});

// Global error handler
app.use(errorHandler);

// --- Start ---
async function start() {
  try {
    await connect();
    app.listen(config.port, '0.0.0.0', () => {
      console.log(`[server] GlowOps API listening on 0.0.0.0:${config.port}`);
      console.log(`[server] Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    console.error('[server] Failed to start:', err);
    process.exit(1);
  }
}

start();
