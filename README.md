# BugBoard App v2

A professional full-stack project and bug/ticket management foundation app.

## Stack

- Frontend: Next.js + TypeScript + Tailwind CSS
- Backend: Python + FastAPI + SQLAlchemy + Alembic-ready structure
- Database: PostgreSQL
- DevOps: Docker Compose for local development and VPS-ready production structure

## What is included in v2

- Professional modular folder structure
- Docker development setup
- Production Docker Compose starter
- FastAPI API versioning: `/api/v1`
- Project CRUD
- Ticket CRUD
- Ticket status update
- Dashboard summary endpoint
- Search and status filters
- Clean responsive UI
- GitLab-ready `.gitlab-ci.yml`
- VPS deployment notes

## Local development quick start

```bash
docker compose -f docker-compose.dev.yml up --build
```

Open:

- Frontend: http://localhost:3000
- Backend API docs: http://localhost:8000/docs
- Backend health: http://localhost:8000/health

## Important local port note

PostgreSQL is exposed on your computer as `5434`, but inside Docker it remains `5432`.

```yaml
ports:
  - "5434:5432"
```

Backend must connect to database using:

```text
postgresql+psycopg2://postgres:postgres@db:5432/bugboard_v2
```

Do not change backend DB URL to `db:5434` inside Docker.

## Recommended Git branches

```text
main        stable production code
develop     active development
feature/*   new feature work
fix/*       bug fixes
release/*   release preparation
```

## Next milestone suggestions

1. Authentication with JWT
2. User roles: Admin, Manager, Developer, Client
3. Ticket comments
4. Activity history
5. File upload
6. Dashboard charts
7. VPS deployment with SSL
