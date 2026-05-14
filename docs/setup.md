# Local Setup Guide

## Prerequisites

- Docker Desktop
- Git
- VS Code
- Node.js and Python are optional locally because Docker runs them inside containers.

## Start app

```bash
docker compose -f docker-compose.dev.yml up --build
```

## Stop app

```bash
docker compose -f docker-compose.dev.yml down
```

## Reset database

```bash
docker compose -f docker-compose.dev.yml down -v
docker compose -f docker-compose.dev.yml up --build
```

## Useful logs

```bash
docker logs bugboard-v2-backend
docker logs bugboard-v2-frontend
docker logs bugboard-v2-db
```
