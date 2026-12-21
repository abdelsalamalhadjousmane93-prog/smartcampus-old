# SmartCampus

Room browsing and booking platform for the campus (ENSA Khouribga, DevOps module project).

| Layer    | Technology                                                              |
|----------|-------------------------------------------------------------------------|
| Frontend | React 18, TypeScript, Vite, TailwindCSS 4, React Router                 |
| Backend  | Spring Boot 4, Spring Security (JWT), Spring Data JPA, Flyway           |
| Database | PostgreSQL 16                                                           |
| DevOps   | Docker Compose, Nginx, Jenkins, GitHub, Jira, Terraform, Ansible        |

## Run everything with Docker

```bash
cp .env.example .env
docker compose up -d --build
```

| Service      | URL                                              |
|--------------|--------------------------------------------------|
| Application  | http://localhost:3000                            |
| API health   | http://localhost:3000/api/actuator/health        |
| Swagger UI   | http://localhost:3000/api/swagger-ui/index.html  |

The first start of PostgreSQL can take a while: wait until `docker compose ps` shows the database as healthy.
To reset the database (migrations are replayed): `docker compose down -v`.

## Demo accounts

Created by the migration `V3__seed_demo_data.sql` (**demonstration only**, remove it for a real deployment).
All accounts use the password `SmartCampus2026`.

| Role          | Email                |
|---------------|----------------------|
| Administrator | admin@usms.ac.ma     |
| Staff         | staff@usms.ac.ma     |
| Student       | student@usms.ac.ma   |

## Local development

```bash
docker compose up -d db                     # PostgreSQL on localhost:5433
cd backend && ./mvnw spring-boot:run        # API on http://localhost:8081/api
cd frontend && npm install && npm run dev   # UI on http://localhost:5173 (proxies /api)
```

Ports: Jenkins 8080, API 8081, Vite 5173, Compose frontend 3000, PostgreSQL 5433.

## Authentication API

| Method | Route            | Access    | Description                                 |
|--------|------------------|-----------|---------------------------------------------|
| POST   | `/api/auth/register` | public | Create a STUDENT account (institutional email) |
| POST   | `/api/auth/login`    | public | Returns a JWT; 3 failures lock the account 15 min |
| GET    | `/api/auth/me`       | any user | Current user                                |

Every error follows one format: `status`, `code` (stable, e.g. `INVALID_CREDENTIALS`), `message`, `path`, `timestamp`, `fieldErrors`.

## Tests

```bash
cd backend && ./mvnw verify      # unit tests + context test on H2
cd frontend && npm run lint && npm run test -- --run
```
