# PulseWatch — API Health & Uptime Monitor

A full-stack MERN observability platform for monitoring HTTP endpoints, tracking uptime percentages, visualizing response latency, and running automated background health checks.

Built for the **Frigga Cloud Labs** technical assessment and verified with **CodeZero (Code0)**.

---

## Features

- **Endpoint Management:** Create, edit, delete, and manually ping HTTP monitors (`GET`, `HEAD`, `POST`) with configurable expected HTTP status codes and check intervals.
- **Automated Background Scheduler:** Runs recurring checks via `node-cron` and records historical results automatically.
- **Resilient Health Checks:** Uses an 8-second Axios timeout with `validateStatus: () => true` so `4xx`/`5xx` responses, timeouts (`ECONNABORTED`), and network errors are accurately logged as `DOWN` with error messages.
- **Live Observability Dashboard:** Displays total monitors, operational count, down count, average latency, 24h uptime percentage, status filter pills (`All`, `UP`, `DOWN`, `PENDING`), search, and 30-second auto-refresh.
- **Monitor Details & Latency Chart:** Interactive Recharts area chart showing recent response times, min/max/avg latency cards, uptime percentage, and a recent ping logs table.
- **Automatic Log Retention:** MongoDB TTL index automatically expires `PingLog` documents after 7 days to keep storage bounded.

---

## Tech Stack

| Layer        | Technologies                                                                 |
| :----------- | :--------------------------------------------------------------------------- |
| **Frontend** | React (Vite 8), Tailwind CSS v4, Axios, React Router, Recharts, Lucide Icons |
| **Backend**  | Node.js, Express.js, Mongoose, Axios, `node-cron`, Zod                       |
| **Database** | MongoDB 7 (Docker)                                                           |
| **Tooling**  | ESLint, CodeZero (Code0)                                                     |

---

## Project Structure

```text
pulsewatch/
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── api/
│   │   │   └── monitorApi.js       # Axios client & response interceptor
│   │   ├── components/
│   │   │   ├── AddMonitorModal.jsx # Create & edit monitor modal
│   │   │   ├── MonitorCard.jsx     # Dashboard monitor card with quick actions
│   │   │   ├── Navbar.jsx          # Top navigation bar
│   │   │   ├── StatsCards.jsx      # Summary KPI cards
│   │   │   └── StatusBadge.jsx     # UP / DOWN / PENDING status pill
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx       # Overview, filters, search, auto-refresh
│   │   │   └── MonitorDetails.jsx  # Recharts latency chart & ping logs table
│   │   ├── App.jsx                 # Route definitions
│   │   ├── index.css               # Tailwind CSS v4 base styles
│   │   └── main.jsx                # React entry point
│   └── vite.config.js              # Dev server & /api proxy to port 5000
└── server/                         # Express + MongoDB backend
    └── src/
        ├── controllers/
        │   └── monitorController.js
        ├── models/
        │   ├── Monitor.js
        │   └── PingLog.js
        ├── routes/
        │   └── monitorRoutes.js
        └── services/
            └── pingService.js      # Core Axios health-check runner
```

---

## Architecture Flow (Manual Ping)

```text
MonitorCard.jsx (⚡ Ping now)
  └─> Dashboard.jsx / MonitorDetails.jsx (onPing)
        └─> monitorApi.triggerCheck(id)
              └─> POST /api/v1/monitors/:id/check
                    └─> monitorRoutes.js -> monitorController.triggerCheck()
                          └─> pingService.runCheck(monitor)
                                ├─> Axios request (8s timeout, validateStatus: () => true)
                                ├─> PingLog.create(...)        [TTL: 7 days]
                                └─> Monitor.findByIdAndUpdate(lastStatus, lastCheckedAt)
                          └─> 201 Created (PingLog JSON)
                    └─> Frontend refreshes monitors/logs & updates chart
```

---

## Local Setup

### 1. Prerequisites

- Node.js (v18+)
- Docker Desktop (for local MongoDB 7)

### 2. Clone the Repository

```bash
git clone [https://github.com/MallikarjunEE26/pulsewatch.git](https://github.com/MallikarjunEE26/pulsewatch.git)
cd pulsewatch
```

### 3. Start MongoDB (Docker)

```bash
docker run -d --name pulsewatch-mongo -p 27017:27017 mongo:7
```

Verify the container is running:

```bash
docker ps --filter "name=pulsewatch-mongo"
```

### 4. Start the Backend (`server/`)

```bash
cd server
npm install
npm run dev
```

The API runs on `http://localhost:5000`. Verify health:

```bash
curl http://localhost:5000/api/health
```

### 5. Start the Frontend (`client/`)

Open a new terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## API Endpoints

| Method   | Endpoint                     | Description                                 |
| :------- | :--------------------------- | :------------------------------------------ |
| `GET`    | `/api/health`                | Server health check (`status`, `timestamp`) |
| `GET`    | `/api/v1/monitors`           | List all monitors                           |
| `POST`   | `/api/v1/monitors`           | Create a new monitor                        |
| `GET`    | `/api/v1/monitors/:id`       | Get a single monitor by ID                  |
| `PATCH`  | `/api/v1/monitors/:id`       | Update monitor configuration                |
| `DELETE` | `/api/v1/monitors/:id`       | Delete a monitor                            |
| `POST`   | `/api/v1/monitors/:id/check` | Trigger an immediate manual ping            |
| `GET`    | `/api/v1/monitors/:id/logs`  | Retrieve recent ping logs for a monitor     |

---

## Database Schemas

### `Monitor`

- `name`, `url`, `method` (`GET` | `HEAD` | `POST`), `expectedStatus`, `intervalMinutes`, `isActive`
- Cached state: `lastStatus` (`UP` | `DOWN` | `PENDING`), `lastCheckedAt`
- Timestamps: `createdAt`, `updatedAt`

### `PingLog`

- `monitorId` (ObjectId ref to `Monitor`, indexed)
- `status` (`UP` | `DOWN`), `statusCode`, `responseTimeMs`, `errorMessage`, `checkedAt`
- Indexes:
  - Compound index on `{ monitorId: 1, checkedAt: -1 }` for fast time-series queries
  - TTL index on `{ checkedAt: 1 }` with `expireAfterSeconds: 604800` (7 days)

---

## Scripts

### Frontend (`client/`)

```bash
npm run dev      # Start Vite dev server (port 5173)
npm run lint     # Run ESLint
npm run build    # Production build to dist/
```

### Backend (`server/`)

```bash
npm run dev      # Start Express API with auto-reload (port 5000)
```

---

## Verification & Testing

End-to-end verification covered:

1. All 8 API endpoints (`GET /api/health`, full CRUD on `/api/v1/monitors`, manual `/check`, and `/logs`).
2. `UP` state tracking against `https://api.github.com` (`200 OK`).
3. `DOWN` state tracking against `https://httpstat.us/500` (`500` recorded as `DOWN` with error message).
4. Frontend linting (`eslint .`) and production bundling (`vite build`).
5. Cross-stack architecture tracing via **CodeZero (Code0)** in VS Code.

---

## License

MIT — Built by [Sowmya K S](https://github.com/Sowmya918)
