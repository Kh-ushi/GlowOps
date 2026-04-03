# GlowOps Dashboard - PRD

## Problem Statement
Production-ready internal workflow dashboard for a cosmetics company. Named "GlowOps Dashboard" with modern minimal design using teal + charcoal palette.

## Architecture
- **Backend**: FastAPI + MongoDB (Motor async driver)
- **Frontend**: React + Tailwind + Shadcn UI + Recharts
- **Database**: MongoDB (products collection)

## User Personas
- Internal operations team managing cosmetics inventory
- Data analysts running sales analysis reports
- Inventory managers monitoring stock levels

## Core Requirements
1. CSV data upload and processing
2. Sortable/filterable product data table
3. Comprehensive analysis dashboard with 6 metrics

## What's Been Implemented (Feb 2026)
- **Data Upload Page**: Drag-and-drop CSV upload with validation, success/error feedback
- **Dashboard Page**: Full data table with column sorting, search filter, category dropdown, low stock highlighting
- **Analysis Page**: Bento grid with Total Revenue, Best Category, Inventory Risk (H/M/L), Top 3 Products, Category Sales bar chart, Low Stock Alerts
- **Layout**: Dark charcoal sidebar, glass topbar, professional Swiss design aesthetic
- **Backend API**: POST /api/upload, GET /api/products, GET /api/analysis, DELETE /api/products
- **Design**: Manrope + IBM Plex Sans fonts, teal #0F5B5D accent, 1px borders, no shadows

## Prioritized Backlog
### P0 - Complete
- All core features implemented and tested (100% pass rate)

### P1 - Next Phase
- Data export (CSV/PDF report generation)
- Date range filtering on dashboard
- Product detail view/edit capabilities
- Pagination for large datasets

### P2 - Future
- Multi-file upload support
- Historical data comparison
- Automated email alerts for low stock
- User authentication & role-based access
- Dashboard customization (drag-and-drop widgets)
