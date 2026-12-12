# CloudPulse — API & Service Uptime Monitor

CloudPulse is a lightweight, full-stack MERN (MongoDB, Express.js, React.js, Node.js) observability dashboard built for developers and DevOps engineers to register HTTP/HTTPS service endpoints, trigger real-time health checks, measure latency, and inspect historical incident logs.

---

## Key Features & Workflows

- **Service Endpoint Management:** Register, view, filter, and delete monitored endpoints with environment tags (`Production`, `Staging`, `Development`) and expected HTTP status codes (`100–599`).
- **On-Demand & Bulk Health Checks:** Ping an individual service or run concurrent checks across all registered monitors (`Ping All Services`) with a strict 5-second `AbortController` timeout.
- **Latency & Status Telemetry:** High-resolution response timing (`performance.now()`), real-time summary metrics (Total Monitors, Healthy UP, Down/Incidents, Average Latency), and filterable status views (`UP`, `DOWN`, `PENDING`).
- **Incident History Logs:** Every health check is persisted in MongoDB (`HealthLog`), allowing engineers to inspect recent status codes, response latencies, and specific failure reasons (e.g., timeouts, DNS lookup failures, connection refused, or unexpected HTTP status codes).
- **Security & Input Hardening:** Client-side and server-side URL validation with SSRF protection blocking loopback (`localhost`, `127.0.0.1`, `::1`) and private IP ranges (`10.x.x.x`, `172.16–31.x.x`, `192.168.x.x`, `169.254.x.x`), plus redirect blocking (`redirect: 'error'`).

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, Axios, Lucide React
- **Backend:** Node.js, Express.js (ES Modules), Native `fetch` + `AbortController`
- **Database:** MongoDB Atlas with Mongoose ODM (`Service` and `HealthLog` collections)
- **AI Development Assistant:** Code0 (`frigga.code0`) VS Code Extension

---

## Application Architecture

```text
cloudpulse-uptime-monitor/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB Atlas connection setup
│   ├── controllers/
│   │   └── serviceController.js  # CRUD, single/bulk ping & log retrieval logic
│   ├── middleware/
│   │   └── errorHandler.js       # Centralized Express & Mongoose error formatting
│   ├── models/
│   │   ├── Service.js            # Monitored service schema & URL validation
│   │   └── HealthLog.js          # Indexed health check history schema
│   ├── routes/
│   │   └── serviceRoutes.js      # RESTful API route definitions
│   ├── utils/
│   │   └── pingService.js        # SSRF guard, timeout controller & latency timer
│   ├── .env.example
│   ├── server.js                 # Express app entry point
│   └── testApi.js                # Standalone end-to-end API verification script
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AddServiceForm.jsx
│   │   │   ├── LogsModal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ServiceCard.jsx
│   │   │   └── SummaryCards.jsx
│   │   ├── services/
│   │   │   └── api.js            # Centralized Axios API client
│   │   ├── App.jsx               # Main dashboard state & filtering
│   │   └── main.jsx
│   └── vite.config.js
├── screenshots/
│   ├── dashboard.png
│   └── logs-modal.png
└── README.md

API Endpoints
HTTP Method

Endpoint

Description

GET

/api/health

Check whether the CloudPulse backend server is running.

GET

/api/services

Retrieve all registered services. Supports filtering by environment and status.

POST

/api/services

Register a new service endpoint with URL validation and duplicate URL prevention.

DELETE

/api/services/:id

Delete a registered service along with its associated health logs.

POST

/api/services/:id/ping

Perform a health check on a specific service, record the result, and update its current status.

POST

/api/services/ping-all

Run health checks concurrently for all registered services and update their statuses independently.

GET

/api/services/:id/logs

Retrieve the 15 most recent health check logs for a specific service.

Setup & Installation Instructions
Prerequisites
Node.js (v18+ recommended for native fetch support)

A MongoDB Atlas cluster or local MongoDB instance

1. Clone the Repository
Bash
git clone [https://github.com/abhishekke277/cloudpulse-uptime-monitor.git](https://github.com/abhishekke277/cloudpulse-uptime-monitor.git)
cd cloudpulse-uptime-monitor

2. Backend Setup
Bash
cd backend
npm install
Create a .env file inside backend/ (refer to backend/.env.example):

Code snippet
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
Start the backend server:

Bash
npm run dev

3. Frontend Setup
Open a new terminal in the root directory:

Bash
cd frontend
npm install
Create a .env file inside frontend/ (optional, defaults to http://localhost:5000/api):

Code snippet
VITE_API_URL=http://localhost:5000/api
Start the frontend development server:

Bash
npm run dev
Open the local Vite URL (typically http://localhost:5173) in your browser.

Testing & Verification
Automated API Integration Script (backend/testApi.js):
With the backend running on port 5000, execute:

Bash
cd backend
node testApi.js

This script verifies service creation (201), pinging a healthy endpoint (UP), pinging an error endpoint (DOWN), retrieving logs, and deleting test records (12 passed, 0 failed).

Manual Edge-Case Verification:

Verified rejection of malformed URLs, duplicate service URLs, invalid MongoDB ObjectIds (400 Bad Request), and private/localhost URLs (SSRF protection).

Verified UI loading/disabled button states during concurrent API calls and empty-state filtering.

Known Limitations
On-Demand Execution: Health checks are triggered on-demand (Ping / Ping All) rather than via automated background cron workers, keeping the deployment stateless and free-tier friendly.

Single-User Workspace: Authentication/multi-tenancy is intentionally omitted to focus on core monitoring reliability and clean API design within the assessment scope.


Screenshots
Main Monitoring Dashboard
Service Health Check History Modal
AI Development Experience (Code0 VS Code Extension)
During development, I used the Code0 (frigga.code0) extension in VS Code to review edge cases, generate integration tests, and audit frontend accessibility. Every AI-generated suggestion was independently reviewed, tested, and adjusted before committing:

1. Backend Edge-Case & Security Hardening (pingService.js & serviceController.js):

How Code0 Helped: Analyzed the initial ping utility and controllers, flagging potential SSRF vulnerabilities (allowing localhost or private IP monitoring), open-redirect following, duplicate URL registration, and unvalidated :id parameters in getServiceLogs.

Independent Verification & Outcome: Reviewed the generated regex/IP checks, ensured valid public endpoints were unaffected, and confirmed via Postman/API calls that http://localhost:5000 and invalid ObjectIds now cleanly return 400 errors while pingAllServices isolates per-service failures using Promise.allSettled.

2. Automated API Verification Script (backend/testApi.js):

How Code0 Helped: Generated an end-to-end verification script covering service creation, healthy/failing endpoint pings, log retrieval, and cleanup.

Independent Verification & Outcome: Caught two initial issues in Code0's first draft—it imported node-fetch (uninstalled) and used Jest describe/test syntax despite no test runner being configured, and referenced data.id instead of data.data._id. Guided Code0 to rewrite it using Node's native global fetch and ran node testApi.js against MongoDB Atlas, passing all 12 assertions.

3. Frontend Accessibility & Client-Side Guardrails (AddServiceForm.jsx & App.jsx):

How Code0 Helped: Audited React components for missing ARIA attributes (aria-label, aria-pressed, role="alert"), delete confirmation prompts, and client-side private-IP validation.

Independent Verification & Outcome: Inspected the rendered UI in the browser after Code0 applied edits and caught a JSX grid layout regression where helper text pushed the submit button onto a new row and nested filter <div> tags broke alignment. Manually cleaned up the JSX container structure while preserving all accessibility and SSRF validation improvements.