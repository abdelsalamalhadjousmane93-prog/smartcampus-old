# SmartCampus

Room browsing and booking platform for the campus (ENSA Khouribga, DevOps module project).

| Layer    | Technology                                                      |
|----------|-----------------------------------------------------------------|
| Frontend | React 18, TypeScript, Vite, TailwindCSS 4, React Router         |
| Backend  | Spring Boot 4, Spring Security (JWT), Spring Data JPA, Flyway   |
| Database | PostgreSQL 16                                                   |
| DevOps   | Docker Compose, Nginx, Jenkins, GitHub, Jira, Terraform         |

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
docker compose up -d db                 # PostgreSQL on localhost:5433
cd backend && ./mvnw spring-boot:run    # API on http://localhost:8081/api
cd frontend && npm install && npm run dev   # UI on http://localhost:5173 (proxies /api)
```

Ports: Jenkins 8080, API 8081, Vite 5173, Compose frontend 3000, PostgreSQL 5433.

## Authentication API

| Method | Route                | Access   | Description                                       |
|--------|----------------------|----------|---------------------------------------------------|
| POST   | `/api/auth/register` | public   | Create a STUDENT account (institutional email)    |
| POST   | `/api/auth/login`    | public   | Returns a JWT; 3 failures lock the account 15 min | 
| GET    | `/api/auth/me`       | any user | Current user                                      |

Every error follows one format: `status`, `code` (stable, e.g. `INVALID_CREDENTIALS`), `message`, `path`, `timestamp`, `fieldErrors`.

## Staff space (espace Personnel)

Staff members (role `STAFF`) browse rooms, book classrooms and amphitheaters, follow the weekly schedule of a room
and manage their bookings. Pages: `/app/staff/rooms`, `/app/staff/book`, `/app/staff/schedule`, `/app/staff/bookings`.

| Method | Route                                   | Access          | Description                                                     |
|--------|-----------------------------------------|-----------------|-----------------------------------------------------------------|
| GET    | `/api/rooms`                            | any user        | Paginated catalogue (minCapacity, type, building, q, equipment) |
| GET    | `/api/rooms/{id}`                       | any user        | Room detail                                                     |
| GET    | `/api/rooms/{id}/availability?date=`    | any user        | Occupied slots of a day (no personal data)                      |
| GET    | `/api/rooms/{id}/schedule?weekStart=`   | STAFF, ADMIN    | Weekly schedule with the booker of each slot                    |
| GET    | `/api/equipment`                        | any user        | Equipment list for the filters                                  |
| POST   | `/api/bookings`                         | any user        | Create a booking (rules depend on the role)                     |
| POST   | `/api/bookings/recurring`               | STAFF, ADMIN    | Weekly series (1 to 8 weeks), conflicts skipped                 |
| GET    | `/api/bookings/me`                      | any user        | My bookings (status, roomId, from, to, page)                    |
| PATCH  | `/api/bookings/{id}/cancel`             | owner, ADMIN    | Cancel until 1 hour before the start                            |

Booking rules (campus time zone `Africa/Casablanca`, configurable in `app.booking.*`): 30 minutes minimum, 4 hours maximum for staff
(2 hours for students), between 08:00 and 20:00 on a single day, starting in the future and at most 14 days ahead
(only the first occurrence of a series is subject to this horizon), purpose mandatory for staff. Double booking is prevented by
an application check and by a PostgreSQL exclusion constraint. Business errors return stable codes (`BOOKING_CONFLICT`, `BOOKING_OUTSIDE_HOURS`...).

## Tests

```bash
cd backend && ./mvnw verify      # unit tests + context test on H2
cd frontend && npm run lint && npm run test -- --run
```

## Administrator space (espace Administrateur)

All routes below require the `ADMIN` role (`/api/admin/**`, enforced by the security filter chain and `@PreAuthorize`).
Pages: `/app` (dashboard with KPIs and charts), `/app/admin/{occupancy,rooms,equipment,users,bookings,security}`.

| Method | Route                                               | Description                                                              |
|--------|-----------------------------------------------------|--------------------------------------------------------------------------|
| GET    | `/api/admin/rooms`                                  | Rooms incl. inactive (q, building, type, active, page)                   |
| POST/PUT | `/api/admin/rooms[/{id}]`                         | Create / edit a room (unique name per building, capacity > 0)            |
| PATCH  | `/api/admin/rooms/{id}/status`                      | Activate / deactivate (refused with upcoming bookings, RG7)              |
| GET    | `/api/admin/rooms/{id}/upcoming-bookings`           | Bookings blocking a deactivation                                         |
| GET/POST/PUT/DELETE | `/api/admin/equipment[/{id}]`          | Equipment catalogue (delete refused while assigned to rooms)             |
| GET    | `/api/admin/users`                                  | Search by name/e-mail, role, status                                      |
| PATCH  | `/api/admin/users/{id}/role` and `/status`          | Change role, (de)activate (not self, never the last admin)               |
| POST   | `/api/admin/users/{id}/unlock`                      | Remove a lockout                                                         |
| GET    | `/api/admin/bookings` and `/export`                 | Supervision with filters, CSV export                                     |
| POST   | `/api/admin/bookings/{id}/cancel`                   | Forced cancellation, `reason` mandatory                                  |
| GET    | `/api/admin/security-events`, `/audit-log`          | Failed logins / lockouts, journal of admin actions (migration V5)        |
| GET    | `/api/admin/stats/overview`, `/occupancy?from=&to=` | Dashboard KPIs; occupancy per room/building/type/day/hour (max 366 days) |

Occupancy rate = booked hours / bookable hours (opening hours, `app.booking.opens-at` to `closes-at`), per day of the period.

## Student space (espace Étudiant)

Students (role `STUDENT`) find a free study room or lab, book it, follow their quota and manage their bookings.
Pages: `/app` (home: quota, next bookings, rooms free right now), `/app/student/rooms` (catalogue),
`/app/student/rooms/{id}` (detail, availability of the chosen day, booking form), `/app/student/bookings` (upcoming / past tabs).

| Method | Route                              | Description                                                                                   |
|--------|------------------------------------|-----------------------------------------------------------------------------------------------|
| GET    | `/api/bookings/me?scope=`          | `UPCOMING` (confirmed, not ended, soonest first) or `PAST` (cancelled or ended, latest first) |
| GET    | `/api/me/summary`                  | Quota (`upcoming / max`), next 3 bookings, bookings and hours of the month, rules of the role |
| GET    | `/api/me/free-rooms`               | Rooms the user may book that are free right now, with the time they stay free (closed outside opening hours) |
| GET    | `/api/me/calendar.ics`             | Upcoming bookings as an iCalendar file (Google Calendar, Outlook, Apple Calendar)             |

Student rules (RG1, RG4, RG5): study rooms and labs only, 30 minutes to 2 hours, at most 3 upcoming confirmed bookings,
cancellation until 1 hour before the start. The interface reads these values from `/api/me/summary` and never hard-codes them,
so changing `app.booking.*` or a role policy is reflected everywhere. A student never sees who booked a busy slot.
Rooms of other types stay visible in the catalogue (to plan with a lecturer) but are marked "reserved for staff".
