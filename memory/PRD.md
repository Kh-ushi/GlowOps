# GlowOps Dashboard - PRD

## Problem Statement
Production-ready internal workflow dashboard for a cosmetics company. Named "GlowOps Dashboard" with modern minimal design using teal + charcoal palette.

## Architecture
- **Backend**: Node.js Express with clean architecture (routes -> controllers -> services -> utils)
- **Frontend**: React + Tailwind + Shadcn UI + Recharts
- **Database**: MongoDB with write-through in-memory cache
- **Migration**: Replaced original FastAPI backend with Node.js Express

## Backend Architecture (Node.js Express)
```
src/
  config/       - Environment config, MongoDB connection
  routes/       - Express route definitions (upload, data, analyze, health)
  controllers/  - Request handling logic
  services/     - Business logic (dataStore with cache, analysisService)
  utils/        - CSV parser, response helpers
  middlewares/  - Error handler, request logger, file validator
```

## API Endpoints
- `POST /api/v1/upload` - CSV upload with validation + precomputed analysis cache
- `GET /api/v1/data` - Products with search, category filter, sorting
- `POST /api/v1/analyze` - O(n) analysis computation (cached from upload)
- `DELETE /api/v1/data` - Clear all data
- `GET /api/health` - Health check with uptime

## Data Schema
```json
{ productName: string, category: string, price: number, sales: number, stock: number, date: string }
```

## Features Implemented (Apr 2026)
- Write-through cache (MongoDB persistence + in-memory reads)
- O(n) single-pass analysis (top 3, low stock, category sales, revenue, risk)
- Rate limiting (100 req/min/IP)
- Structured JSON error responses
- Multer file validation middleware
- Morgan request logging
- Configurable LOW_STOCK_THRESHOLD via .env
- Precomputed analysis cache on upload

## Prioritized Backlog
### P1 - Next Phase
- Data export (CSV/PDF report generation)
- Date range filtering
- Pagination for large datasets
- WebSocket for real-time updates

### P2 - Future
- Authentication & RBAC
- Multi-file upload
- Historical data comparison
- Automated email alerts
