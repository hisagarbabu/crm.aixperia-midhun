# crm.aixperia-midhun

## Development

    docker compose up --build

## Production

Every push to `main` builds the images, pushes them to GHCR and deploys them
(`.github/workflows/production.yml`).

Images:

- `ghcr.io/hisagarbabu/crm.aixperia-midhun-frontend`
- `ghcr.io/hisagarbabu/crm.aixperia-midhun-backend`

Required repository secrets: `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY`, `GHCR_USER`,
`GHCR_READ_TOKEN` (needs `read:packages`).

Optional repository variable: `HTTP_PORT` (default `80`).

HTTPS: the first deploy gets a Let's Encrypt certificate for `crm.aixperia.com`; the
`certbot` container renews it. DNS must point to the server, ports 80 and 443 must be
open, and public port 80 must reach this project's nginx.

On the server:

    cd ~/crm.aixperia-midhun
    docker compose -f docker-compose.prod.yml ps
    docker compose -f docker-compose.prod.yml logs -f
    docker compose -f docker-compose.prod.yml down

To roll back, set `IMAGE_TAG` in `.env` to an older commit SHA, then run:

    docker compose -f docker-compose.prod.yml up -d
    docker compose -f docker-compose.prod.yml restart nginx
