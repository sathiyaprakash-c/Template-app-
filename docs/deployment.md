# VPS Deployment Starter Notes

## Recommended VPS minimum

- 2 vCPU
- 4 GB RAM
- 40 GB SSD/NVMe
- Ubuntu 24.04 LTS

## Production principles

- Expose only ports 80 and 443 publicly.
- Keep PostgreSQL internal to Docker network.
- Use strong database passwords.
- Store secrets in `.env`, not inside Git.
- Add automated PostgreSQL backups before real production use.
- Add HTTPS using Certbot, Traefik, Caddy, or Nginx Proxy Manager.

## Production start command

```bash
cp .env.example .env
# edit .env values first
docker compose -f docker-compose.prod.yml up -d --build
```

## Future CI/CD idea

GitLab can later deploy through SSH to the VPS and run:

```bash
git pull
docker compose -f docker-compose.prod.yml up -d --build
```
