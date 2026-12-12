# CloudPulse — API & Service Uptime Monitor

> A full-stack MERN application that lets developers register HTTP/HTTPS endpoints, run real-time health checks, measure response latency, and browse incident history — all from a clean dashboard.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [Tech Stack](#3-tech-stack)
4. [Application Architecture](#4-application-architecture)
5. [API Reference](#5-api-reference)
6. [Setup & Installation](#6-setup--installation)
7. [Running the Application](#7-running-the-application)
8. [Testing & Verification](#8-testing--verification)
9. [Screenshots](#9-screenshots)
10. [AI Development Experience (Code0)](#10-ai-development-experience-code0)
11. [Known Limitations](#11-known-limitations)

---

## 1. Project Overview

Modern teams run APIs across multiple environments — production, staging, and development. When something goes down, you want to know immediately. CloudPulse solves this by acting as a lightweight uptime monitor: you register any public HTTP/HTTPS endpoint, hit **Ping**, and instantly see whether the service is `UP` or `DOWN`, how fast it responded, and a full history of past checks.

The project was built as a full-stack MERN assignment to demonstrate end-to-end application design, clean API architecture, MongoDB data modelling, security hardening (SSRF protection), and professional code quality.

---

## 2. Features

| Feature | Description |
|---|---|
| **Register Endpoints** | Add any public HTTP/HTTPS URL with a name, environment tag (`Production`, `Staging`, `Development`), and expected HTTP status code. |
| **Single Ping** | Trigger an on-demand health check for one service. Result, latency, and status are saved instantly. |
| **Ping All** | Run concurrent health checks across every registered endpoint in one click using `Promise.allSettled` — one slow service never blocks the rest. |
| **Live Metrics** | Summary cards show Total Monitors, Healthy (UP), Incidents (DOWN), and Average Latency across all services. |
| **Filter & Search** | Filter the dashboard by environment and by status (`UP` / `DOWN` / `PENDING`) to cut through the noise. |
| **Incident Logs** | Every health check is persisted. Click **View Logs** on any service to see the last 15 checks with timestamps, status codes, latency, and failure reasons. |
| **Safe Delete** | Deleting a monitor also removes all its associated health logs atomically. A confirmation prompt prevents accidents. |
| **SSRF Protection** | The backend rejects any URL pointing to `localhost`, `127.x.x.x`, private IP ranges (`10.x`, `172.16–31.x`, `192.168.x`), and link-local addresses before making any outbound request. |
| **Timeout Handling** | Each outbound ping uses an `AbortController` with a strict 5-second timeout. The error message shown to users is human-readable (`"Request timed out after 5000ms"`, `"DNS lookup failed"`, etc.). |
| **Input Validation** | Duplicate URLs, invalid HTTP status codes, malformed URLs, and invalid MongoDB ObjectIds are all rejected with descriptive `400` errors — both client-side and server-side. |

---

## 3. Tech Stack

### Frontend
| Package | Version | Purpose |
|---|---|---|
| React | 19 | UI component library |
| Vite | 8 | Build tool and dev server |
| Tailwind CSS | 4 | Utility-first styling |
| Axios | 1.x | HTTP client for API calls |
| Lucide React | 1.x | Icon library |

### Backend
| Package | Version | Purpose |
|---|---|---|
| Node.js | 18+ | Runtime (native `fetch` support) |
| Express.js | 4.x | REST API framework (ES Modules) |
| Mongoose | 8.x | MongoDB ODM |
| dotenv | 16.x | Environment variable management |
| cors | 2.x | Cross-origin request handling |
| nodemon | 3.x | Dev auto-restart |

### Database
| Technology | Purpose |
|---|---|
| MongoDB Atlas | Cloud-hosted NoSQL database |
| Mongoose Schemas | `Service` collection and `HealthLog` collection with index on `serviceId` |

### AI Development Tool
| Tool | Purpose |
|---|---|
| **Code0** (`frigga.code0`) | VS Code extension used for security review, test generation, and accessibility auditing |

---

## 4. Application Architecture

```
cloudpulse-uptime-monitor/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB Atlas connection (Mongoose)
│   ├── controllers/
│   │   └── serviceController.js  # All business logic: CRUD, ping, bulk ping, logs
│   ├── middleware/
│   │   └── errorHandler.js       # Centralized error formatting for Express
│   ├── models/
│   │   ├── Service.js            # Monitored service schema with status tracking
│   │   └── HealthLog.js          # Health check history schema (indexed by serviceId)
│   ├── routes/
│   │   └── serviceRoutes.js      # RESTful route definitions
│   ├── utils/
│   │   └── pingService.js        # SSRF guard + AbortController + latency timer
│   ├── .env.example              # Template for environment variables
│   ├── server.js                 # Express app entry point
│   └── testApi.js                # End-to-end API verification script
│
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── AddServiceForm.jsx  # Form to register a new endpoint
│       │   ├── LogsModal.jsx       # Health check history modal
│       │   ├── Navbar.jsx          # Top bar with Ping All action
│       │   ├── ServiceCard.jsx     # Individual monitor card
│       │   └── SummaryCards.jsx    # Aggregate metrics (UP / DOWN / Latency)
│       ├── services/
│       │   └── api.js              # Centralized Axios client
│       ├── App.jsx                 # Root state management and filtering
│       └── main.jsx                # React entry point
│
├── screenshots/
│   ├── dashboard.png
│   └── logs-modal.png
└── README.md
```

### How the pieces connect

```
React (Vite)  ──Axios──▶  Express REST API  ──Mongoose──▶  MongoDB Atlas
                                │
                         pingService.js
                      (fetch + AbortController)
                                │
                         External HTTP endpoint
```

1. The React frontend calls the Express API via Axios (all API URLs are centralized in `src/services/api.js`).
2. The Express controller validates the request, queries MongoDB via Mongoose, and delegates outbound pings to `pingService.js`.
3. `pingService.js` performs the SSRF check, fires a native `fetch` with a 5-second timeout, measures latency using `performance.now()`, and returns a structured result.
4. The result is saved as a `HealthLog` document and the parent `Service` document is updated with the latest status.
5. The frontend receives the updated service object and re-renders the card in place — no full page reload.

---

## 5. API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Verify the backend server is running |
| `GET` | `/api/services` | Get all services (supports `?environment=` and `?status=` query filters) |
| `POST` | `/api/services` | Register a new service endpoint |
| `DELETE` | `/api/services/:id` | Delete a service and all its health logs |
| `POST` | `/api/services/:id/ping` | Trigger a live health check for one service |
| `POST` | `/api/services/ping-all` | Run concurrent health checks for all services |
| `GET` | `/api/services/:id/logs` | Get the 15 most recent health check logs for a service |

### Example: Register a Service

**Request**
```json
POST /api/services
{
  "name": "JSONPlaceholder API",
  "url": "https://jsonplaceholder.typicode.com/posts/1",
  "environment": "Production",
  "expectedStatus": 200
}
```

**Response `201`**
```json
{
  "success": true,
  "data": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "name": "JSONPlaceholder API",
    "url": "https://jsonplaceholder.typicode.com/posts/1",
    "environment": "Production",
    "expectedStatus": 200,
    "currentStatus": "PENDING",
    "lastStatusCode": null,
    "lastLatencyMs": null,
    "lastCheckedAt": null
  }
}
```

---

## 6. Setup & Installation

### Prerequisites

- **Node.js v18 or higher** — required for native `fetch` support (no polyfill needed)
- **npm** — comes bundled with Node.js
- **MongoDB Atlas account** — free tier works fine, or use a local MongoDB instance

### Step 1 — Clone the repository

```bash
git clone https://github.com/abhishekke277/cloudpulse-uptime-monitor.git
cd cloudpulse-uptime-monitor
```

### Step 2 — Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend/` folder. Use `.env.example` as your template:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
```

> **How to get your MongoDB URI:** Log in to [MongoDB Atlas](https://cloud.mongodb.com) → select your cluster → click **Connect** → choose **Connect your application** → copy the connection string and replace `<password>` with your database user's password.

### Step 3 — Frontend setup

Open a **new terminal** at the project root:

```bash
cd frontend
npm install
```

Optionally create a `.env` file inside `frontend/` to point at a custom backend URL (defaults to `http://localhost:5000/api`):

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 7. Running the Application

You need **two terminals open at the same time**.

**Terminal 1 — Start the backend:**
```bash
cd backend
npm run dev
```
Expected output: `Server running on port 5000`

**Terminal 2 — Start the frontend:**
```bash
cd frontend
npm run dev
```
Expected output: `Local: http://localhost:5173`

Open **http://localhost:5173** in your browser. The dashboard should load and immediately connect to the backend.

---

## 8. Testing & Verification

### Automated API script

With the backend running, execute the integration script from the `backend/` folder:

```bash
cd backend
node testApi.js
```

The script covers the following scenarios end-to-end:
- Register a valid service → expects `201`
- Ping a live healthy endpoint → expects `isUp: true`
- Ping a URL that returns an unexpected status → expects `isUp: false`
- Retrieve health logs for the created service
- Delete the test service → expects `200` and confirms logs are cleaned up

All 12 assertions pass against MongoDB Atlas.

### Manual edge cases verified

| Scenario | Expected Behaviour |
|---|---|
| Submit a `localhost` URL | `400` — SSRF blocked |
| Submit a private IP (`192.168.1.1`) | `400` — SSRF blocked |
| Duplicate service URL | `400` — "A service with this URL already exists" |
| Invalid MongoDB ObjectId in URL | `400` — "Invalid resource ID format" |
| `expectedStatus` outside 100–599 | `400` — validation error |
| Ping a domain that does not exist | `DOWN` — "DNS lookup failed (Domain not found)" |
| Ping an endpoint that takes >5s | `DOWN` — "Request timed out after 5000ms" |
| Click Ping All with 0 services | Returns empty array gracefully |

---

## 9. Screenshots

### Main Monitoring Dashboard
![Dashboard](screenshots/dashboard.png)

### Health Check Incident Log Modal
![Logs Modal](screenshots/logs-modal.png)

---

## 10. AI Development Experience (Code0)

All development used the **Code0** (`frigga.code0`) VS Code extension. Below are the five specific tasks where Code0 contributed, what it produced, and what I independently caught and fixed before committing.

---

### Task 1 — SSRF & Security Hardening (`pingService.js`, `serviceController.js`)

**What I asked Code0 to do:**
Review the initial ping utility and flag any security holes before the first commit.

**What Code0 helped with:**
Code0 identified four issues: (1) the original utility allowed pinging `localhost` and private IPs, enabling SSRF attacks; (2) `fetch` was configured with the default `redirect: 'follow'`, which could be abused via open redirect chains; (3) duplicate service URLs were not checked; (4) the `getServiceLogs` controller accepted any string as `req.params.id` without validating ObjectId format.

**What I independently verified:**
I reviewed the generated regex patterns for private IP ranges (`10.x`, `172.16–31.x`, `192.168.x`, `169.254.x`, `127.x`, `::1`, `fe80::`) against the IANA address space tables to confirm correctness. I then tested each blocked range manually via Postman and confirmed valid public endpoints like `https://jsonplaceholder.typicode.com` still passed through cleanly.

**Outcome:**
`pingService.js` now has a `validateUrl()` function that throws a descriptive error for any SSRF risk before a single byte leaves the server. `redirect: 'error'` was added to the fetch call. Duplicate URL detection and ObjectId format validation were added to the controller.

---

### Task 2 — Automated API Verification Script (`backend/testApi.js`)

**What I asked Code0 to do:**
Generate an end-to-end integration script that creates a service, pings it, retrieves logs, and cleans up — all in a single `node testApi.js` run.

**What Code0 helped with:**
Code0 drafted the full script with assertions covering all major flows.

**What I independently caught and fixed:**
The first draft had two bugs: (1) it imported `node-fetch` which was not installed (Node 18 has native `fetch`); (2) it used Jest-style `describe/test` syntax even though no test runner was configured; (3) it referenced `data.id` instead of `data.data._id` for the created service's MongoDB `_id`. I guided Code0 to rewrite it as a plain Node script using the global `fetch`, then ran it against the live Atlas cluster to confirm all 12 assertions passed.

**Outcome:**
A single `node testApi.js` command now validates the entire API lifecycle in under 10 seconds, with zero external test dependencies.

---

### Task 3 — Frontend Accessibility & Client-Side Validation (`AddServiceForm.jsx`, `App.jsx`)

**What I asked Code0 to do:**
Audit the React components for missing accessibility attributes and add client-side SSRF validation so private IPs are blocked before the network request is ever made.

**What Code0 helped with:**
Code0 added `aria-label`, `aria-pressed`, and `role="alert"` attributes to interactive elements, added a delete confirmation prompt, and ported the private-IP regex from `pingService.js` into the form's client-side validation.

**What I independently caught and fixed:**
After applying Code0's edits, the UI had a layout regression — the helper text in the form pushed the submit button to a new row, and nested `<div>` tags broke the filter bar alignment. I inspected the rendered output in the browser's DevTools and manually fixed the JSX container structure while keeping all the accessibility improvements intact.

**Outcome:**
The form now blocks private IP submission before hitting the API, all interactive buttons have ARIA labels, and the layout renders correctly across screen widths.

---

### Task 4 — Centralized Error Handling (`errorHandler.js`)

**What I asked Code0 to do:**
Replace the scattered `try/catch` patterns in each controller with a single centralized Express error middleware.

**What Code0 helped with:**
Code0 generated the `errorHandler` middleware that maps Mongoose `ValidationError` and `CastError` exceptions to clean `400` JSON responses, with a fallback `500` for unexpected errors.

**What I independently verified:**
I traced through each controller to confirm every `catch (error) { next(error) }` call correctly propagated to the middleware rather than sending its own response. I tested the Mongoose `CastError` path by deliberately sending a non-hex string as a service ID and confirmed the response was `400` with `"Invalid resource ID format"` rather than a raw Mongoose stack trace.

**Outcome:**
All error responses follow a consistent `{ success: false, message: "..." }` shape, making the frontend error handling straightforward.

---

### Task 5 — `Promise.allSettled` for Bulk Ping Isolation (`serviceController.js`)

**What I asked Code0 to do:**
Refactor `pingAllServices` so that one failing service does not abort checks for all other services in the batch.

**What Code0 helped with:**
Code0 replaced `Promise.all` with `Promise.allSettled` and added per-rejection logging so the failing service ID appears in server logs without throwing.

**What I independently verified:**
I added a deliberately broken endpoint (non-existent domain) to my monitor list alongside two healthy services, then called `POST /api/services/ping-all`. I confirmed the broken service was marked `DOWN` in the response while the two healthy services showed `UP`, and no `500` error was returned from the route.

**Outcome:**
Bulk pings are now fault-isolated: each service is updated independently, the response always returns the full updated service list, and partial failures are logged server-side without user-facing errors.

---

## 11. Known Limitations

**On-demand checks only:**
Health checks run when you click Ping or Ping All. There is no background cron worker or scheduled polling. This was a deliberate trade-off to keep the deployment stateless and free-tier friendly. Adding a scheduler (e.g. `node-cron`) would be a natural next step.

**No authentication:**
The application is a single-workspace tool with no user accounts or multi-tenancy. Authentication was intentionally omitted to keep the focus on monitoring reliability and clean API design within the assignment scope.

**Public URLs only:**
The SSRF protection blocks all private IP ranges and localhost, so internal network endpoints cannot be monitored. This is by design — the monitor is intended for internet-accessible services.

**15-log cap per service:**
The logs endpoint returns the 15 most recent checks. Pagination or a configurable limit would be a straightforward enhancement.
