# 🚀 SmartCourier Logistics Ecosystem

![Java 21](https://img.shields.io/badge/JAVA-21-F89820?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot 3.3.4](https://img.shields.io/badge/SPRING%20BOOT-3.3.4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![React 19](https://img.shields.io/badge/REACT-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![RabbitMQ](https://img.shields.io/badge/RABBITMQ-FF6600?style=for-the-badge&logo=rabbitmq&logoColor=white)
![MySQL 8.0](https://img.shields.io/badge/MYSQL-8.0-005C84?style=for-the-badge&logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/DOCKER-2496ED?style=for-the-badge&logo=docker&logoColor=white)

An event-driven microservices platform (local Docker demo) designed to orchestrate the complete logistics lifecycle—from dynamic shipping calculations and package booking to timeline tracking and asynchronous customer notifications.

This project demonstrates modern cloud-native architectural patterns, including the **Database-per-Service paradigm**, **Event-Driven Architecture (EDA)**, **Centralized Configuration (single-repo native mode)**, **Distributed Tracing**, and **three separate React portals** for Customers, Admins, and Delivery Agents.

---

## 📌 Project Status

**Local-only project — not deployed.** There is no public/live URL: the backend runs as 11 Docker Compose containers on your machine and the three frontends run locally with Vite (ports `5173`/`5174`/`5175`). Sample data (see *Sample Operational Data*) is seeded locally for evaluation and interviews; it is not real customers, revenue, or shipments.

---

## 🏗️ Architecture Overview

SmartCourier completely decouples the client presentation layers from the backend services. The backend utilizes **Spring Cloud** for API Gateway routing, service discovery, and centralized configuration, communicating asynchronously via **RabbitMQ** to prevent blocking operations during high-latency tasks (like SMTP email dispatches).

### System Architecture

![System Architecture](images/architecture.png)

### How Requests & Events Flow
1. **Authentication (JWT):** Users/admins log in via `POST /auth/login` through the API Gateway. `auth-service` validates credentials against `auth_db` and returns a signed JWT (`token: <jwt>`). Protected requests include `Authorization: Bearer <token>`, which `api-gateway` validates (`AuthenticationFilter`) before routing downstream.
2. **Delivery & Tracking (EDA):** `delivery-service` persists bookings in `delivery_db` and emits events to RabbitMQ. `tracking-service` consumes them to append timeline entries in `tracking_db`.
3. **Async Notifications:** `notification-service` listens to RabbitMQ for OTP, booking, delivery, password-reset, and new-admin credential events and sends emails via Gmail SMTP.
4. **Discovery & Config:** All services register with Eureka (`service-registry`) and pull runtime configuration from `config-server` (`classpath:/config/*.yml` inside this repo).
5. **Observability:** All services ship distributed traces to `zipkin-server` (`http://localhost:9411`).

---

## 🧩 Microservices Landscape

### Backend Services
| Service | Port | Description |
| :--- | :---: | :--- |
| **API Gateway** | `8080` | Central entry point. Handles routing, CORS, JWT validation, and trace ID propagation. |
| **Auth Service** | `8081` | Handles JWT generation, email OTP verification, password resets, profiles, RBAC security, and `SuperAdminSeeder`. |
| **Delivery Service** | `8082` | Core business logic: pricing algorithms, bookings, invoicing, support feedback/issues, reports summary, and RabbitMQ event publishing. |
| **Tracking Service** | `8083` | Manages location updates, timestamped delivery history logs, and proof-of-delivery image uploads. |
| **Admin Service** | `8084` | Aggregates delivery and tracking data for admin dashboard operations and reports. |
| **Notification Service** | `8085` | Consumes RabbitMQ events to dispatch asynchronous emails via Gmail SMTP. |
| **Eureka Registry** | `8761` | Dynamic service discovery and registry. |
| **Config Server** | `8888` | Centralized configuration management (`native` profile — reads `config-server/src/main/resources/config/`). |

### Infrastructure & Frontends
| Component | Port | Description |
| :--- | :---: | :--- |
| **MySQL 8.0** | `3307` → `3306` | Hosts 3 isolated databases: `auth_db`, `delivery_db`, and `tracking_db`. |
| **RabbitMQ** | `5672` / `15672` | AMQP message broker (`5672`) and Management Web UI (`15672`). |
| **Zipkin Server** | `9411` | Distributed request tracing UI (Micrometer + Zipkin). |
| **User Portal** (`frontend-user`) | `5173` | Customer web app for booking, tracking, invoices, and profile management. |
| **Admin Portal** (`frontend-admin`) | `5174` | Admin console for managing users, deliveries, tracking updates, reports, and CSV exports. |
| **Delivery Agent Portal** (`frontend-agent`) | `5175` | Agent-only app for assigned deliveries, status updates, activity, and profile. No self-signup — Admin creates agent accounts. |

---

## ✨ Key Features

- **Role-Based Access Control (RBAC):** Separate permissions for `ROLE_CUSTOMER`, `ROLE_DELIVERY_AGENT`, `ROLE_ADMIN`, and `ROLE_SUPER_ADMIN`. CEO model: Super Admin (CEO) has view-only oversight — dashboard, reports, activity, tracking lookup — and creates Admins; Admin runs all daily operations — creates delivery agents, manages customers/agents, assigns deliveries and updates status. Backend enforces this (Super Admin gets 403 on assign/status/user-management operations).
- **Privacy-safe customer activity:** Customer portal My Activity shows only that customer's real shipment booking/status/delivered updates (tracking number on a delivery entity, subject = that customer; legacy booked rows by actor) in friendly wording — no login activity, employee/user ids, actor details, or legacy generic rows without a tracking number, so a customer with no shipments sees an empty activity. Full internal activity remains available to Admin/Super Admin and agents see their own activity. In the internal Activity view, accounts are labelled by sequence within their role — `Super Admin` (no number), `Admin ID-1`, `Admin ID-2`, `Customer ID-1`, `Delivery Agent ID-1` (creation order per role, not the database id, so deleted/reset accounts leave no gaps in the display; deleted accounts show e.g. `Customer (deleted)`).
- **Dynamic Shipping & Invoicing:** Automated price calculation based on shipment details with invoice generation.
- **Tracking Timeline & Proof of Delivery:** Append-only tracking timeline (updated via delivery events, no websocket push) with photo proof uploads stored in `tracking-uploads/`.
- **Email OTP & Async Email Workflows:** Non-blocking OTP verification, password reset, booking confirmation, delivery confirmation, and new-admin credential emails via RabbitMQ.
- **Clickable stat cards & filters:** Dashboard/Users/Agents/Activity/Reports cards and status chips open the matching filtered view (e.g. Users → Customers only or Delivery Agents only; Delivered → delivered deliveries; Open Issues → open support issues), in all three portals.
- **Honest payment state:** Pay on Delivery works end to end; online card payment is not connected yet and the UI says so plainly — confirming a Pay Now booking charges no card.
- **Admin Reports & CSV Export:** Filterable user lists (`SmartCourier_Users_<date>.csv`) and date-range shipment reports (`SmartCourier_Report_<start>_to_<end>.csv`).
- **Centralized Single-Repo Config:** Spring Cloud Config Server serves all 6 service YAMLs directly from this repository—no separate config repo required.
- **Distributed Tracing:** Full end-to-end request visibility across services via Zipkin.

### Roles at a Glance

| Role | Portal | Can do |
| :--- | :--- | :--- |
| **Super Admin (CEO)** | Admin portal `:5174` | View-only oversight: dashboard, reports/income, activity, feedback, tracking lookup; creates Admin accounts. Daily operations (assigning deliveries, managing users/agents, resolving feedback) return `403`. |
| **Admin** | Admin portal `:5174` | Runs daily operations: creates delivery agents, manages customers/agents, assigns deliveries, updates status, resolves support feedback, exports reports. |
| **Delivery Agent** | Agent portal `:5175` | Sees only deliveries assigned to them, updates delivery status/proof, views own activity and profile, raises support feedback. No self-signup. |
| **Customer** | Customer portal `:5173` | Books shipments, tracks own shipments, views own invoices/activity/feedback and profile. Never sees employees, other customers, or login activity. |

---

## 📁 Project Structure (What Does What)

```text
SmartCourier/
├── README.md                          # Master guide (architecture, setup, commands, troubleshooting)
├── docker-compose.yml                 # Builds, configures, and connects all 11 backend containers
├── db/seed/                           # Optional idempotent sample-data seed (seed.sh + seed.sql)
├── .env.example                       # Template of required environment variables
├── .env                               # Your local passwords/secrets (gitignored — never commit)
│
├── service-registry/                  # Eureka discovery server (:8761)
├── config-server/                     # Spring Cloud Config Server (:8888)
│   └── src/main/resources/config/     # All 6 centralized service YAML files (see below)
├── api-gateway/                       # Gateway routing, CORS, JWT filter (:8080)
│
├── auth-service/                      # Auth, JWT, OTP, profiles, SuperAdminSeeder (:8081)
├── delivery-service/                  # Bookings, pricing, invoices, events (:8082)
├── tracking-service/                  # Tracking timeline & delivery proof uploads (:8083)
├── admin-service/                     # Admin dashboard aggregation (:8084)
├── notification-service/              # RabbitMQ consumer & Gmail SMTP sender (:8085)
│
├── frontend-user/                     # Customer React + Vite + Tailwind v3 app (:5173)
│   └── src/pages/                     # Home, Login, Signup, CreateShipment, Track, Profile
├── frontend-admin/                    # Admin React + Vite + Tailwind v4 app (:5174)
│   └── src/pages/                     # Login, Dashboard, Deliveries, TrackingDetails, Users, Reports, Settings, AdminProfile
├── frontend-agent/                    # Delivery Agent React + Vite + Tailwind v3 app (:5175)
│   └── src/pages/                     # Login, Dashboard (assigned deliveries), MyActivity, Profile, ForgotPassword
│
├── admin-uploads/                     # Profile images uploaded via auth-service
├── tracking-uploads/                  # Proof-of-delivery images uploaded via tracking-service
├── images/                            # Architecture diagram (architecture.png)
├── gen_slides.py                      # Python generator for the HTML presentation
└── smartcourier_presentation.html     # Presentation slide deck
```

### Inside Every Backend Service (`<service>/`)
- `pom.xml` — Maven dependencies & Java 21 / Spring Boot `3.3.4` build configuration.
- `Dockerfile` — Multi-stage build: Maven (`maven:3.9-eclipse-temurin-21`) compiles the JAR inside Docker, runtime is `eclipse-temurin:21-jre-alpine`. No local `target/*.jar` or local Java/Maven needed.
- `src/main/resources/application.yaml` — Minimal bootstrap config (service name + link to `config-server`).
- `src/main/java/org/raoamigos/<service>/` — `controller/`, `service/`, `repository/`, `entity/`, `dto/`, and `config/` packages.

### Centralized Config Files (`config-server/src/main/resources/config/`)
| File | Controls |
| :--- | :--- |
| `api-gateway.yml` | Port `8080`, route mapping (`/auth/**`, `/deliveries/**`, `/feedback/**`, `/tracking/**`, `/admin/**`), CORS, JWT secret, Zipkin |
| `auth-service.yml` | Port `8081`, `auth_db`, RabbitMQ host, JWT secret & 24h expiration, Zipkin |
| `delivery-service.yml` | Port `8082`, `delivery_db`, RabbitMQ host, JWT secret, Zipkin |
| `tracking-service.yml` | Port `8083`, `tracking_db`, RabbitMQ host, `5MB` upload limit, `/app/tracking-uploads/`, JWT secret, Zipkin |
| `admin-service.yml` | Port `8084`, Eureka client, JWT secret, Zipkin |
| `notification-service.yml` | Port `8085`, RabbitMQ host, Gmail SMTP defaults, sender name (`SmartCourier`), frontend URL, Zipkin |

> **Important:** `jwt.secret` is read from the `JWT_SECRET` environment variable (set in `.env`, injected by Docker Compose into `api-gateway`, `auth-service`, `delivery-service`, `tracking-service`, and `admin-service`, so all five share one value). There is no default in the repo. After editing any YAML file here, rebuild and restart `config-server`.

---

## 🛠️ Tech Stack

- **Backend:** Java 21, Spring Boot 3.3.4, Spring Cloud (Gateway, Eureka, Config), Spring Security, Spring Data JPA, Hibernate, JWT, Spring AMQP, Spring Mail.
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS (v3 in User/Agent portals, v4 in Admin portal), Axios, React Router 7, Framer Motion, Lucide React, React Hot Toast.
- **Infrastructure & DevOps:** Docker, Docker Compose, RabbitMQ 3, Zipkin, MySQL 8.0, Maven, Git.

---

## 🚀 Local Setup & Installation

### Prerequisites
- **Docker Desktop** (required for MySQL, RabbitMQ, Zipkin, and all backend microservices)
- **Node.js 18+** & **npm** (for the three React frontends)
- **Java 21+** & **Maven 3.8+** *(optional — only needed to build locally without Docker Maven)*

---

### 1. Clone & Navigate to the Project
```bash
git clone https://github.com/siddanthgaikwad/SmartCourier.git
cd SmartCourier
```

### 2. Configure Environment Variables (`.env`)
Copy the template and set your own values (compose refuses to start if `DB_PASSWORD`, `RABBITMQ_PASSWORD`, or `JWT_SECRET` is missing/empty — there are no default passwords or secrets in this repo; `.env` is gitignored and must never be committed):
```bash
cp .env.example .env
```

Edit `.env`:
```env
DB_PASSWORD=
RABBITMQ_PASSWORD=
JWT_SECRET=            # generate: openssl rand -hex 32
SUPER_ADMIN_PASSWORD=  # needed before first startup on a fresh DB

# Optional — required only for outbound OTP / notification emails
GMAIL_USERNAME=
OTP_DEV_MODE=false
GMAIL_APP_PASSWORD=
```

> **Note:** Gmail rejects regular account passwords for SMTP. To enable email sending, enable 2-Step Verification on Google Account, generate a **16-character App Password** (*Security → App passwords*), and paste it into `GMAIL_APP_PASSWORD`.

### 3. Backend JARs (built by Docker — nothing to do)
Each service `Dockerfile` is a multi-stage build, so `docker compose up --build`
(step 4) compiles every JAR inside Docker. No pre-built `target/*.jar` is
shipped in this repo and no local Java/Maven install is needed. The Docker
Maven command under *Maintenance Commands* is only for rebuilding/testing a
single service by hand.

### 4. Start Infrastructure & All Backend Microservices
Make sure **Docker Desktop** is running, then launch all 11 containers:
```bash
docker compose up -d --build
```

Check that all containers are up:
```bash
docker ps
```

### 5. Install & Start the Three Frontends
Open **three separate terminals** and run each frontend **from its own directory**:

**Terminal 1 — User Portal (`http://localhost:5173`):**
```bash
cd frontend-user
npm install        # required once on a new OS (e.g. macOS arm64)
npm run dev -- --port 5173 --strictPort
```

**Terminal 2 — Admin Portal (`http://localhost:5174`):**
```bash
cd frontend-admin
npm install        # required once on a new OS (e.g. macOS arm64)
npm run dev -- --port 5174 --strictPort
```

**Terminal 3 — Delivery Agent Portal (`http://localhost:5175`):**
```bash
cd frontend-agent
npm install        # required once on a new OS (e.g. macOS arm64)
npm run dev        # already pinned to port 5175
```

*(If `vite` shows `Permission denied` on macOS/Linux after copying files from Windows, run `node node_modules/vite/bin/vite.js --port 5173 --strictPort` inside that frontend folder instead.)*

### 6. Verify Every Service Is Healthy
Wait ~30–45 seconds after starting Docker, then check:
- **Eureka Dashboard (confirm all 6 services are listed):** http://localhost:8761
  - `ADMIN-SERVICE`, `API-GATEWAY`, `AUTH-SERVICE`, `DELIVERY-SERVICE`, `NOTIFICATION-SERVICE`, `TRACKING-SERVICE`
- **API Gateway Health:** http://localhost:8080/actuator/health → `{"status":"UP"}`
- **Delivery Health:** http://localhost:8082/actuator/health → `{"status":"UP"}`
- **Tracking Health:** http://localhost:8083/actuator/health → `{"status":"UP"}`
- **Admin Health:** http://localhost:8084/actuator/health → `{"status":"UP"}`
- **Config Server:** http://localhost:8888/api-gateway/default → returns `classpath:/config/api-gateway.yml`
- **RabbitMQ Management UI:** http://localhost:15672 (login: `guest` / `RABBITMQ_PASSWORD`)
- **Zipkin Tracing UI:** http://localhost:9411
- **User App:** http://localhost:5173
- **Admin App:** http://localhost:5174
- **Delivery Agent App:** http://localhost:5175/login (agent accounts only; customers/admins are rejected there, and agents are rejected by the customer/admin portals)

### 7. Log In as Super Admin
1. Open http://localhost:5174
2. Sign in as the seeded **Super Admin** — email `siddgaikwad000@gmail.com`, password = the `SUPER_ADMIN_PASSWORD` value from your `.env`.
3. After authentication, you will be redirected to `/dashboard`.

*(Password login does not depend on SMTP/email, so it works immediately. `SUPER_ADMIN_PASSWORD` is authoritative: `SuperAdminSeeder` creates the account on first startup and re-syncs the stored hash on every startup if the value changed. After editing `.env`, recreate the container so it picks up the new value — `docker compose up -d --force-recreate auth-service`; a plain restart reuses the old container environment. If `SUPER_ADMIN_PASSWORD` is empty, seeding is skipped and no Super Admin login exists.)*

### 8. (Optional) Load Sample Operational Data
With the backend containers up, run `./db/seed/seed.sh` — see *Sample Operational Data* below for exactly what it adds and the sample logins.

---

## 🔧 Maintenance Commands

### Stop the Stack
```bash
# Stop all backend containers (keeps MySQL data)
docker compose down

# Stop AND wipe MySQL data volume (completely fresh database)
docker compose down -v
```
*(Press `Ctrl+C` in each frontend terminal to stop the React dev servers.)*

### Rebuild & Restart One Service Only
```bash
docker run --rm \
  -v "$PWD/<service-name>":/app \
  -v "$HOME/.m2":/root/.m2 \
  -w /app \
  maven:3.9-eclipse-temurin-21-alpine mvn -DskipTests package

docker compose up -d --build --no-deps <service-name>
```

### Enable Outbound Emails Later
After setting `GMAIL_USERNAME` and `GMAIL_APP_PASSWORD` in `.env`:
```bash
docker compose up -d notification-service
```

### View Logs
```bash
docker logs -f api-gateway
docker logs -f auth-service
docker logs -f notification-service
```

### Run Tests & Frontend Checks
Backend unit tests (33 test classes across the 8 services) run per service with Docker Maven — no local Java/Maven needed:
```bash
# One service (example: auth-service)
docker run --rm \
  -v "$PWD/auth-service":/app \
  -v "$HOME/.m2":/root/.m2 \
  -w /app \
  maven:3.9-eclipse-temurin-21-alpine mvn test

# All backend services
for s in service-registry config-server api-gateway auth-service delivery-service tracking-service admin-service notification-service; do
  echo "== $s"
  docker run --rm -v "$PWD/$s":/app -v "$HOME/.m2":/root/.m2 -w /app \
    maven:3.9-eclipse-temurin-21-alpine mvn test || break
done
```

Frontend type-check/build and lint, per portal:
```bash
cd frontend-user   # or frontend-admin / frontend-agent
npm install
npm run build      # tsc -b && vite build
npm run lint
```

### Access MySQL CLI
```bash
docker exec -it mysql-db mysql -uroot -p
# Then run: SHOW DATABASES; USE auth_db; SELECT id, username, email, role FROM users;
```

---

## 🐛 Troubleshooting

| Problem | Cause & Fix |
| :--- | :--- |
| `frontend-user` shows `The text-secondary-900 class does not exist` | Vite was launched from the repo root instead of `frontend-user/`. Run it from inside `frontend-user/`. |
| `Cannot find native binding @rolldown/binding-darwin-arm64` | `node_modules` came from another OS. Run `npm install` inside `frontend-user/`, `frontend-admin/`, and `frontend-agent/`. |
| `sh: .../node_modules/.bin/vite: Permission denied` | Missing execute bit on `.bin/vite`. Run `node node_modules/vite/bin/vite.js --port 5173 --strictPort` inside the frontend folder. |
| `notification-service` health shows `DOWN` | Gmail SMTP is unreachable or `GMAIL_APP_PASSWORD` is invalid. Add a valid 16-char Google App Password to `.env` and run `docker compose up -d notification-service`. Email is optional — the rest of the stack works without it (see local OTP note below). |
| `auth-service` `/actuator/health` returns `403` | Expected — Spring Security protects unauthenticated actuator paths. Check Eureka (`:8761`) or test `POST /auth/login`. |
| Changing `DB_PASSWORD` in `.env` didn't change MySQL | MySQL only reads `MYSQL_ROOT_PASSWORD` on an empty volume. Run `ALTER USER 'root'@'%' IDENTIFIED BY '<new>';` inside MySQL, or wipe with `docker compose down -v`. |
| `failed to connect to the docker API` | Open **Docker Desktop** and wait until the engine finishes starting. |
| Missing slide diagrams in `smartcourier_presentation.html` | Only `images/architecture.png` exists in this repo; the other 3 diagram PNGs weren't included in the original project. |
| Creating a Delivery Agent fails: `Data truncated for column 'role'` | Existing database: `users.role` is still the old MySQL `ENUM` (without `ROLE_DELIVERY_AGENT`); Hibernate `ddl-auto=update` never alters it. Run the one-time migration in `auth-service/src/main/resources/db/manual/001_users_role_varchar.sql` (`ALTER TABLE users MODIFY COLUMN role VARCHAR(32) NOT NULL;` in `auth_db`) — existing accounts/roles are preserved. Fresh databases get `varchar(32)` automatically from the entity. |

> **Local dev OTP:** If Gmail SMTP is not configured (or `OTP_DEV_MODE=true`), no OTP email is sent. `notification-service` logs it instead: `docker compose logs notification-service | grep "DEV MODE OTP"`. Configure a Gmail App Password for real email delivery.
>
> **Local dev staff credentials:** Same rule for new Admin / Delivery Agent accounts — the auto-generated password is not emailed in dev mode; `notification-service` logs it: `docker compose logs notification-service | grep "DEV MODE STAFF CREDENTIALS"`. If a staff password is lost, use **Forgot password** on the admin login page; the reset code is logged as `DEV MODE PASSWORD RESET OTP` in dev mode. No need to delete/recreate the account.

---

## Support Feedback & Reports

Customers and delivery agents can raise support submissions (`FEEDBACK` with an optional 1–5 rating, or `ISSUE`) from their portals; Admin runs the support queue and Super Admin (CEO) has view-only oversight, consistent with the rest of the system. Submissions live in `delivery_db.customer_feedback` in delivery-service, reached through the gateway `feedback-service` route (`/feedback/**` → `DELIVERY-SERVICE`, JWT required; identity is taken from the gateway `X-User-Id` / `X-User-Email` / `X-User-Role` headers, never from the request body). All responses use the standard `ApiResponse` wrapper.

| Endpoint | Roles | Purpose |
| :--- | :--- | :--- |
| `POST /feedback` | Customer, Delivery Agent | Submit feedback/issue: `type` (`FEEDBACK`/`ISSUE`), optional `rating` (1–5), `subject` (3–120 chars), `message` (5–2000 chars), optional `trackingNumber` |
| `GET /feedback/my` | Customer, Delivery Agent | Own submissions, newest first |
| `GET /feedback/admin` | Admin, Super Admin | All submissions, newest first |
| `PUT /feedback/admin/{id}/resolve` | Admin only | Mark a submission `RESOLVED` (sets `resolvedAt`; resolving twice is a no-op) |
| `GET /deliveries/reports/summary` | Admin, Super Admin | Reports summary: `totalIncome` (PAID invoices), `pendingIncome` (UNPAID + PENDING), `totalDeliveries`, `deliveredCount`, `byStatus` counts, per-customer `customers` rollup (email, name, deliveries, `totalSpent` from PAID invoices), and feedback stats (`totalFeedback`, `openFeedback`, `openIssues`, `averageRating`; `0.0` when nothing is rated yet) |

## Sample Operational Data

To make a fresh local installation look like a working courier operation, run the idempotent seed after the backend containers and databases are up:

```bash
./db/seed/seed.sh
```

It adds 3 Admins, 6 Delivery Agents, 12 Customers, 24 assigned deliveries across booked/picked-up/in-transit/out-for-delivery/delivered/delayed/returned states, tracking events, invoices, activity history spanning older completed work and current/upcoming shipments, and 12 support feedback/issue records (ratings 3–5, a mix of open issues and resolved items) in `delivery_db.customer_feedback` — the seed creates that table if Hibernate has not yet, so re-running `./db/seed/seed.sh` after rebuilding delivery-service backfills the feedback rows without duplicating anything. Existing accounts, including Super Admin, are not overwritten and no existing password is changed; running the seed again does not duplicate its records. If accounts you created locally already exist, the seed also tops those accounts up with shipments/tasks, invoices, tracking, activity, and feedback appropriate to their role, so every portal (Super Admin, Admin, agent, customer) shows populated dashboards, reports, income, and feedback views.

These are sample records for local evaluation and interviews, not real customers, revenue, or shipments. Sample accounts use the password `SmartCourier@123` — for example Admin `ananya.rao@smartcourier.in` (`:5174`), Delivery Agent `rahul.verma@smartcourier.in` (`:5175`), and Customer `priya.nair@smartcourier.in` (`:5173`). Change or remove the sample accounts before any shared or production deployment, and never seed sample data into a production database.
