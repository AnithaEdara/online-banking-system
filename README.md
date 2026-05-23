# Nova Bank — Enterprise Full-Stack Banking System

Premium online banking platform built with **Spring Boot 3.5** + **React 19** + **MySQL 8**.

## Prerequisites

- **Java 21** (installed)
- **Node.js 22+** (installed)
- **Docker Desktop** — [Install Docker](https://www.docker.com/products/docker-desktop/) (required for MySQL)

## Quick Start

### 1. Start MySQL

```bash
cd ~/Desktop/nova-bank
docker compose up -d
```

Wait ~30 seconds for MySQL to initialize. Adminer UI: http://localhost:8081

### 2. Start Backend

```bash
cd backend
./gradlew bootRun
```

- API: http://localhost:8082/api/v1
- Swagger: http://localhost:8082/swagger-ui.html

On first run, the database is auto-seeded with test users and sample data.

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

- App: http://localhost:5174

## Test Users

| Role | ID | Username | Email | Password |
|------|-----|----------|-------|----------|
| ADMIN | 1 | `admin` | admin@novabank.com | `Admin@123` |
| USER | 2 | `john.doe` | john@example.com | `User@123` |
| USER | 3 | `jane.smith` | jane@example.com | `User@123` |
| USER | 4 | `mike.wilson` | mike@example.com | `User@123` |
| USER | 5 | `sarah.jones` | sarah@example.com | `User@123` |
| USER | 6 | `alex.brown` | alex@example.com | `User@123` |

**Sample accounts (John Doe):**
- Checking `NV1000000001` — $12,450.00
- Savings `NV1000000002` — $8,200.00

## API Examples (curl)

### Login
```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"john.doe","password":"User@123"}'
```

### Get Accounts (authenticated)
```bash
TOKEN="<accessToken from login>"
curl http://localhost:8080/api/v1/accounts \
  -H "Authorization: Bearer $TOKEN"
```

### Transfer Funds
```bash
curl -X POST http://localhost:8080/api/v1/transactions/transfer \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"fromAccountId":1,"toAccountNumber":"NV1000000003","amount":100.00,"description":"Test transfer"}'
```

### Admin Dashboard Stats
```bash
curl http://localhost:8080/api/v1/admin/dashboard/stats \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

## Project Structure

```
nova-bank/
├── backend/          # Spring Boot REST API
├── frontend/         # React + Vite + Redux Toolkit
├── docker-compose.yml
└── README.md
```

## Features

- JWT authentication with refresh tokens
- Role-based access (USER / ADMIN)
- Account management (checking/savings)
- Deposits, withdrawals, transfers
- Beneficiary management
- Transaction history with search/filter/pagination
- CSV statement export
- Notifications
- Admin dashboard, user management, fraud flagging
- Reports generation
- Premium dark/light UI with glassmorphism

## Environment Variables

Copy `.env.example` to configure:

```bash
cp .env.example .env
```

Key settings:
- `JWT_SECRET` — change in production
- `VITE_API_BASE_URL` — frontend API base (default `/api/v1` via Vite proxy)

## Tech Stack

**Backend:** Spring Boot 3.5, Spring Security, JWT, JPA/Hibernate, MySQL, SpringDoc OpenAPI

**Frontend:** React 19, TypeScript, Redux Toolkit, React Router, Tailwind CSS, Framer Motion, Recharts, Axios

## License

MIT — Portfolio / demonstration project.
