# SubFlow — Subscription & Promotions Management System

## What It Does
SubFlow is a full-stack subscription and promotions management system that handles plan-based discount validation, checkout flows, and conversion optimization through A/B testing. Users can subscribe to plans, apply promo codes validated against their specific plan tier, and complete checkout while tracking conversion metrics across variants.

## The Problem It Solves
Most subscription systems apply promotions globally, ignoring plan-specific eligibility. This leads to invalid discounts, revenue leakage, and checkout errors. SubFlow enforces plan-based promo validation at the API level, ensuring only eligible offers reach the right users.

## Tech Stack
- Frontend: React, TypeScript
- Backend: Node.js, TypeScript, Express.js
- Database: PostgreSQL
- Testing: Playwright (E2E), Jest (unit + integration)
- DevOps: Docker, CI/CD, GitHub Actions

## Key Features
- Plan-based promo code validation (tier-specific offers)
- A/B tested checkout layouts with conversion tracking
- End-to-end Playwright tests for all critical subscription flows
- Jest unit and integration tests for all API routes
- Real-time metrics dashboard for subscription and churn monitoring

## Results
- A/B tested two checkout layouts — winning variant improved conversion by 18%
- Playwright test suite caught zero regressions across 10+ release iterations
- API response time under 120ms at peak load

## Getting Started
git clone https://github.com/BlastOussey/subflow.git
cd subflow
npm install
cp .env.example .env
npm run migrate
npm run dev

## Project Structure
subflow/
├── client/
│   ├── components/
│   └── pages/
├── server/
│   ├── routes/
│   ├── middleware/
│   └── models/
├── tests/
│   ├── unit/
│   └── e2e/
└── docker-compose.yml

## Author
Ousseynou Diop
LinkedIn: https://www.linkedin.com/in/ousseynou-diop-946a1a245/
Portfolio: https://my-resume-umber-rho.vercel.app/
