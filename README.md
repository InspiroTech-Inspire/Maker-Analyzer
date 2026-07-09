# Market Analyzer Pro

Real-time technical analysis for **forex, metals, crypto, indices, and commodities** — indicators, candlestick & chart pattern detection, multi-timeframe confluence scoring, and an asset scanner, all in one self-hosted app.

Built as a TypeScript monorepo:

- **Backend** — Hono + tRPC + Drizzle ORM + MySQL, with a WebSocket server for live quote streaming
- **Frontend** — React 19 + TypeScript + Tailwind CSS + shadcn/ui-style components + TradingView charts
- **Shared** — a single source of truth for types, constants, and utilities used by both apps

---

## ✨ Features

- **Indicator engine**: RSI, SMA (20/50/200), EMA (12/26), MACD, Bollinger Bands, ATR, Stochastic, ADX, VWAP — computed server-side in pure TypeScript (no external TA library dependency)
- **Pattern detection**: candlestick patterns (engulfing, hammer, shooting star, doji, morning/evening star) and swing-based chart patterns (double top/bottom, head & shoulders, triangles)
- **Multi-timeframe confluence**: weighted scoring across 15m/1h/4h/1d (or any combination) to gauge whether timeframes agree
- **Asset scanner**: screen the full asset universe by RSI thresholds, confluence score, asset class, and more
- **Live TradingView charts** embedded per-symbol, plus a WebSocket feed for lightweight live quote ticking in your own UI
- **Personal watchlists** with price alert thresholds (requires wiring up auth — see below)
- **Fully dockerized**, with an Nginx-fronted frontend and a MySQL-backed backend

---

## 📁 Project Structure

```
market-analyzer-pro/
├── apps/
│   ├── backend/     # Hono + tRPC + Drizzle ORM + MySQL
│   └── frontend/    # React 19 + TypeScript + Tailwind
└── packages/
    └── shared/      # Shared types, constants, and utils
```

See inline comments throughout the codebase — every service and route is documented at the point of use.

> **Note on `index.html`**: Vite requires its HTML entry point at the app root (`apps/frontend/index.html`), so that file is the one actually used by the dev server and build. A copy is kept at `apps/frontend/public/index.html` to match the originally requested structure, but if you edit the app shell, edit the root copy.

---

## 🚀 Quick Start (Local Development)

### Prerequisites

- Node.js ≥ 20
- MySQL 8 (or use the provided `docker-compose.yml` to run just the database)
- A free [Twelve Data](https://twelvedata.com) API key (forex/metals/indices/commodities data — 800 requests/day on the free tier)
- Crypto data uses Binance's public REST API and needs **no key**

### 1. Install dependencies

```bash
git clone https://github.com/<your-username>/market-analyzer-pro.git
cd market-analyzer-pro
npm install
```

### 2. Configure environment variables

```bash
cp apps/backend/.env.example apps/backend/.env
```

Edit `apps/backend/.env` and set at minimum:
- `TWELVEDATA_API_KEY`
- `DATABASE_URL` (or the individual `DB_*` vars)
- `JWT_SECRET`

### 3. Start MySQL (if you don't already have one running)

```bash
docker-compose up -d mysql
```

### 4. Push the database schema

```bash
npm run db:generate --workspace=apps/backend
npm run db:migrate --workspace=apps/backend
```

### 5. Run the dev servers

```bash
npm run dev
```

This starts:
- Backend on **http://localhost:4000** (HTTP/tRPC) and **ws://localhost:4001** (WebSocket)
- Frontend on **http://localhost:5173**

---

## 🔐 Wiring Up Authentication

The schema and `protectedProcedure` middleware are in place, but token verification is stubbed out (`routes/trpc.ts`) so you can plug in whatever auth approach you prefer:

- Simplest: issue a JWT on login/signup (add a small `auth.ts` route using `jsonwebtoken` or `jose`), then decode it in `createContext`
- Or swap in a hosted provider (Clerk, Auth0, Supabase Auth) and verify their JWT the same way

Until auth is wired up, `watchlist.*` procedures will return an `UNAUTHORIZED` error — this is expected and the frontend already handles it gracefully with a "sign in to continue" message.

---

## 🐳 Docker Deployment

```bash
cp apps/backend/.env.example .env   # docker-compose reads TWELVEDATA_API_KEY, JWT_SECRET, etc. from here
docker-compose up -d --build
```

This builds and runs three containers:

| Service    | Port | Description                          |
|------------|------|---------------------------------------|
| `mysql`    | 3306 | Database                              |
| `backend`  | 4000, 4001 | Hono API + tRPC + WebSocket    |
| `frontend` | 80   | Nginx serving the built React app     |

Nginx proxies `/trpc/*` and `/ws/*` to the backend, so the frontend only needs to talk to itself in production.

---

## ☁️ Deploying from GitHub

Since both frontend and backend live in one repo, a simple approach:

1. **Backend** — deploy to any Node-friendly host (Railway, Render, Fly.io, a VPS) using `apps/backend/Dockerfile`, or run `npm run build --workspace=apps/backend && npm run start --workspace=apps/backend` directly. Point it at a managed MySQL instance (PlanetScale, RDS, etc.)
2. **Frontend** — deploy to Vercel/Netlify/Cloudflare Pages by building `apps/frontend` (`npm run build --workspace=apps/frontend`, output in `apps/frontend/dist`), setting `VITE_API_URL` and `VITE_WS_URL` to your deployed backend's URL
3. **Or** — use GitHub Actions to build both Docker images and push to a registry, then deploy via `docker-compose.yml` on a single VPS (simplest all-in-one option)

A minimal GitHub Actions workflow for the Docker path:

```yaml
# .github/workflows/deploy.yml
name: Build and Push
on:
  push:
    branches: [main]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/build-push-action@v6
        with:
          context: .
          file: apps/backend/Dockerfile
          push: true
          tags: ghcr.io/${{ github.repository }}/backend:latest
      - uses: docker/build-push-action@v6
        with:
          context: .
          file: apps/frontend/Dockerfile
          push: true
          tags: ghcr.io/${{ github.repository }}/frontend:latest
```

---

## 🧩 Adding a New Indicator

1. Add the calculation function to `apps/backend/src/services/technicalAnalysis.ts`
2. Include its latest value in `buildIndicatorSnapshot()` and extend `IndicatorSnapshot` in `packages/shared/src/types/index.ts`
3. Add a rule to `generateSignals()` if it should produce a buy/sell signal
4. Surface it in `IndicatorsPanel.tsx` on the frontend

## 🧩 Adding a New Asset

Add an entry to `DEFAULT_ASSETS` in `packages/shared/src/constants/index.ts`. Crypto symbols are routed to Binance automatically; everything else routes to Twelve Data. To add a new data provider (e.g. for stocks), extend `apps/backend/src/routes/marketData.ts` following the existing `fetchTwelveDataCandles` / `fetchBinanceCandles` pattern.

---

## ⚠️ Disclaimer

This tool provides technical analysis for informational purposes only and is **not financial advice**. Trading forex, metals, crypto, and other leveraged instruments carries significant risk of loss. Always do your own research and consider consulting a licensed financial advisor before trading.

---

## 📄 License

MIT
