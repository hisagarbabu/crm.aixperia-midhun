# Web app template

React (Vite) frontend, Express backend and nginx with HTTPS, all in Docker, deployed
to a server by GitHub Actions.

All project settings (name, domain, title, ports) are in one file: [`.env`](.env).
It is committed to git, so keep secrets out of it.

## Start a new project from this template

1. Copy this repository into a new one, without its git history (on GitHub:
   **Settings > Template repository**, then **Use this template**).
2. Run `cp .env.sample .env`, then edit `.env`: change at least `APP_NAME`, `COMPOSE_NAME`, `DOMAIN` and `APP_TITLE`.
3. Point the domain's DNS to the server and open ports 80 and 443.
4. In the new GitHub repository, add the secrets listed under Production.
5. Push to `main`. The first deploy also gets the HTTPS certificate.

Each project needs its own server: nginx here uses port 443, and only one project can
use that port. Sharing a server would need a common reverse proxy in front.

## Development

    docker compose up --build

The frontend is on `http://localhost:5173` and the backend on `http://localhost:5000/api`
(change the ports in `.env`).

## Production

Every push to `main` builds the images, pushes them to GHCR and deploys them
(`.github/workflows/production.yml`).

Images are named `ghcr.io/<github owner>/<APP_NAME>-frontend` and `-backend`.

Required repository secrets: `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY`, `GHCR_USER`,
`GHCR_READ_TOKEN` (needs `read:packages`).

Optional repository variable: `HTTP_PORT` (overrides the value in `.env`).

HTTPS: the first deploy gets a Let's Encrypt certificate for `DOMAIN`; the `certbot`
container renews it. DNS must point to the server, ports 80 and 443 must be open, and
public port 80 must reach this project's nginx.

On the server (replace `<APP_NAME>` with the value from `.env`):

    cd ~/<APP_NAME>
    docker compose -f docker-compose.prod.yml ps
    docker compose -f docker-compose.prod.yml logs -f
    docker compose -f docker-compose.prod.yml down

To roll back, set `IMAGE_TAG` in the server's `.env` to an older commit SHA, then run:

    docker compose -f docker-compose.prod.yml up -d
    docker compose -f docker-compose.prod.yml restart nginx
