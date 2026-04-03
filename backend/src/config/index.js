const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

// Strip surrounding quotes from env values
function strip(val) {
  if (!val) return val;
  return val.replace(/^["']|["']$/g, '');
}

module.exports = {
  port: parseInt(strip(process.env.PORT) || '8001', 10),
  mongoUrl: strip(process.env.MONGO_URL) || 'mongodb://localhost:27017',
  dbName: strip(process.env.DB_NAME) || 'test_database',
  corsOrigins: strip(process.env.CORS_ORIGINS) || '*',
  lowStockThreshold: parseInt(strip(process.env.LOW_STOCK_THRESHOLD) || '20', 10),
  rateLimitWindowMs: parseInt(strip(process.env.RATE_LIMIT_WINDOW_MS) || '60000', 10),
  rateLimitMax: parseInt(strip(process.env.RATE_LIMIT_MAX) || '100', 10),
  jwtSecret: strip(process.env.JWT_SECRET),
  adminEmail: strip(process.env.ADMIN_EMAIL) || 'admin@glowops.com',
  adminPassword: strip(process.env.ADMIN_PASSWORD) || 'admin123',
};
