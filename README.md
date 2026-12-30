# 🚀 SmartCourier Logistics Ecosystem

![Java 21](https://img.shields.io/badge/JAVA-21-F89820?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot 3.3.4](https://img.shields.io/badge/SPRING%20BOOT-3.3.4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![React 19](https://img.shields.io/badge/REACT-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![RabbitMQ](https://img.shields.io/badge/RABBITMQ-FF6600?style=for-the-badge&logo=rabbitmq&logoColor=white)
![MySQL 8.0](https://img.shields.io/badge/MYSQL-8.0-005C84?style=for-the-badge&logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/DOCKER-2496ED?style=for-the-badge&logo=docker&logoColor=white)

An enterprise-grade, event-driven microservices platform designed to orchestrate the complete logistics lifecycle—from dynamic shipping calculations and package booking to real-time tracking and asynchronous customer notifications.

This project demonstrates modern cloud-native architectural patterns, including the **Database-per-Service paradigm**, **Event-Driven Architecture (EDA)**, **Centralized Configuration (single-repo native mode)**, **Distributed Tracing**, and a **React Monorepo** with separate Customer and Admin portals.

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
| **Auth Service** | `8081` | Handles JWT generation, 2FA OTP handshakes, password resets, profiles, RBAC security, and `SuperAdminSeeder`. |
| **Delivery Service** | `8082` | Core business logic: pricing algorithms, bookings, invoicing, and RabbitMQ event publishing. |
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

---

## ✨ Key Features

- **Role-Based Access Control (RBAC):** Separate permissions for `ROLE_CUSTOMER`, `ROLE_ADMIN`, and `ROLE_SUPER_ADMIN`.
- **Dynamic Shipping & Invoicing:** Automated price calculation based on shipment details with invoice generation.
- **Real-Time Tracking & Proof of Delivery:** Append-only tracking timeline with photo proof uploads stored in `tracking-uploads/`.
- **2FA OTP & Async Email Workflows:** Non-blocking OTP verification, password reset, booking confirmation, delivery confirmation, and new-admin credential emails via RabbitMQ.
- **Admin Reports & CSV Export:** Filterable user lists (`SmartCourier_Users_<date>.csv`) and date-range shipment reports (`SmartCourier_Report_<start>_to_<end>.csv`).
- **Centralized Single-Repo Config:** Spring Cloud Config Server serves all 6 service YAMLs directly from this repository—no separate config repo required.
- **Distributed Tracing:** Full end-to-end request visibility across services via Zipkin.

---

## 📁 Project Structure (What Does What)

```text
SmartCourier/
├── README.md                          # Master guide (architecture, setup, commands, troubleshooting)
├── docker-compose.yml                 # Builds, configures, and connects all 11 backend containers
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
│
├── admin-uploads/                     # Profile images uploaded via auth-service
├── tracking-uploads/                  # Proof-of-delivery images uploaded via tracking-service
├── images/                            # Architecture diagram (architecture.png)
├── gen_slides.py                      # Python generator for the HTML presentation
└── smartcourier_presentation.html     # Presentation slide deck
```

### Inside Every Backend Service (`<service>/`)
- `pom.xml` — Maven dependencies & Java 21 / Spring Boot `3.3.4` build configuration.
- `Dockerfile` — Packages `target/*.jar` onto `eclipse-temurin:21-jdk-alpine`.
- `src/main/resources/application.yaml` — Minimal bootstrap config (service name + link to `config-server`).
- `src/main/java/org/raoamigos/<service>/` — `controller/`, `service/`, `repository/`, `entity/`, `dto/`, and `config/` packages.

### Centralized Config Files (`config-server/src/main/resources/config/`)
| File | Controls |
| :--- | :--- |
| `api-gateway.yml` | Port `8080`, route mapping (`/auth/**`, `/deliveries/**`, `/tracking/**`, `/admin/**`), CORS, JWT secret, Zipkin |
| `auth-service.yml` | Port `8081`, `auth_db`, RabbitMQ host, JWT secret & 24h expiration, Zipkin |
| `delivery-service.yml` | Port `8082`, `delivery_db`, RabbitMQ host, JWT secret, Zipkin |
| `tracking-service.yml` | Port `8083`, `tracking_db`, RabbitMQ host, `5MB` upload limit, `/app/tracking-uploads/`, JWT secret, Zipkin |
| `admin-service.yml` | Port `8084`, Eureka client, JWT secret, Zipkin |
| `notification-service.yml` | Port `8085`, RabbitMQ host, Gmail SMTP defaults, sender name (`SmartCourier`), frontend URL, Zipkin |

> **Important:** `jwt.secret` must be identical across `api-gateway`, `auth-service`, `delivery-service`, `tracking-service`, and `admin-service`. After editing any YAML file here, rebuild and restart `config-server`.

---

## 🛠️ Tech Stack

- **Backend:** Java 21, Spring Boot 3.3.4, Spring Cloud (Gateway, Eureka, Config), Spring Security, Spring Data JPA, Hibernate, JWT, Spring AMQP, Spring Mail.
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS (v3 in User portal, v4 in Admin portal), Axios, React Router 7, Framer Motion, Lucide React, React Hot Toast.
- **Infrastructure & DevOps:** Docker, Docker Compose, RabbitMQ 3, Zipkin, MySQL 8.0, Maven, Git.

---

## 🚀 Local Setup & Installation

### Prerequisites
- **Docker Desktop** (required for MySQL, RabbitMQ, Zipkin, and all backend microservices)
- **Node.js 18+** & **npm** (for both React frontends)
- **Java 21+** & **Maven 3.8+** *(optional — only needed to build locally without Docker Maven)*

---

### 1. Clone & Navigate to the Project
```bash
cd SmartCourier
```

### 2. Configure Environment Variables (`.env`)
Copy the template and set your passwords:
```bash
cp .env.example .env
```

Edit `.env`:
```env
DB_PASSWORD=your_mysql_password
RABBITMQ_PASSWORD=your_rabbitmq_password
SUPER_ADMIN_PASSWORD=your_super_admin_password

# Optional — required only for outbound OTP / notification emails
GMAIL_USERNAME=your-email@gmail.com
GMAIL_APP_PASSWORD=
```

> **Note:** Gmail rejects regular account passwords for SMTP. To enable email sending, enable 2-Step Verification on Google Account, generate a **16-character App Password** (*Security → App passwords*), and paste it into `GMAIL_APP_PASSWORD`.

### 3. Build Backend JARs *(only needed after editing Java or YAML code)*
Pre-built JARs are already included in `*/target/*.jar` for quick startup. Whenever you modify a backend service, rebuild its JAR using Docker Maven (no local Java/Maven needed):

```bash
docker run --rm \
  -v "$PWD/<service-name>":/app \
  -v "$HOME/.m2":/root/.m2 \
  -w /app \
  maven:3.9-eclipse-temurin-21-alpine mvn -DskipTests package
```

### 4. Start Infrastructure & All Backend Microservices
Make sure **Docker Desktop** is running, then launch all 11 containers:
```bash
docker compose up -d --build
```

Check that all containers are up:
```bash
docker ps
```

### 5. Install & Start Both Frontends
Open **two separate terminals** and run each frontend **from its own directory**:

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

### 7. Log In as Super Admin
1. Open http://localhost:5174
2. Sign in with the seeded **Super Admin** account defined in `auth-service/src/main/java/org/raoamigos/authservice/config/SuperAdminSeeder.java`.
3. After authentication, you will be redirected to `/dashboard`.

*(Password login does not depend on SMTP/email, so it works immediately. Changing `SuperAdminSeeder.java` only affects new databases where that email does not already exist in `auth_db.users`.)*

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

### Run Backend Unit Tests (example: `JwtUtilTest`)
```bash
docker run --rm \
  -v "$PWD/auth-service":/app \
  -v "$HOME/.m2":/root/.m2 \
  -w /app \
  maven:3.9-eclipse-temurin-21-alpine mvn -Dtest=JwtUtilTest test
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
| `Cannot find native binding @rolldown/binding-darwin-arm64` | `node_modules` came from another OS. Run `npm install` inside both `frontend-user/` and `frontend-admin/`. |
| `sh: .../node_modules/.bin/vite: Permission denied` | Missing execute bit on `.bin/vite`. Run `node node_modules/vite/bin/vite.js --port 5173 --strictPort` inside the frontend folder. |
| `notification-service` health is `DOWN` | `GMAIL_APP_PASSWORD` is empty or invalid. Add a 16-char Google App Password to `.env` and run `docker compose up -d notification-service`. |
| `auth-service` `/actuator/health` returns `403` | Expected — Spring Security protects unauthenticated actuator paths. Check Eureka (`:8761`) or test `POST /auth/login`. |
| Changing `DB_PASSWORD` in `.env` didn't change MySQL | MySQL only reads `MYSQL_ROOT_PASSWORD` on an empty volume. Run `ALTER USER 'root'@'%' IDENTIFIED BY '<new>';` inside MySQL, or wipe with `docker compose down -v`. |
| `failed to connect to the docker API` | Open **Docker Desktop** and wait until the engine finishes starting. |
| Missing slide diagrams in `smartcourier_presentation.html` | Only `images/architecture.png` exists in this repo; the other 3 diagram PNGs weren't included in the original project. |
