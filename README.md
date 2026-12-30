# Web app template

React (Vite) frontend, Express backend, MongoDB and nginx with HTTPS, all in Docker, deployed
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

Once, create `backend/.env` with random secrets (it is ignored by git):

    sed -e "s/^JWT_SECRET=.*/JWT_SECRET=$(openssl rand -hex 32)/" \
        -e "s/^SUPERADMIN_PASSWORD=.*/SUPERADMIN_PASSWORD=$(openssl rand -hex 12)/" \
        backend/.env.sample > backend/.env

Then start everything:

    docker compose up --build --renew-anon-volumes

The backend creates the superadmin when it starts, if there is none yet. Sign in with
`SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD` from `backend/.env`. To run only the seeder:

    docker compose exec backend npm run seed:superadmin

Create another admin (there is no public sign-up; it asks for a password):

    docker compose exec backend npm run create-admin -- you@example.com "Your Name"

Optional: add sample people, projects, tasks, queries, events and customers to an empty tracker.
An admin can remove them again from the banner in the app:

    docker compose exec backend npm run seed:sample

The frontend is on `http://localhost:5173` and the backend on `http://localhost:5000/api`
(change the ports in `.env`).

## Using the tracker

- The superadmin and admins see everything. On the Team tab they add people, give them a login, and
  choose which tabs each team can use.
- "Give a login" shows a temporary password once. The person chooses their own at the first sign-in.
- Members log their own tasks, and see only the projects shared with their team or with them.
- Changes appear on everyone's screen at once. The backend keeps the list of open screens in memory,
  so run a single backend container.
- `APP_TIMEZONE` in `.env` decides what "today" is on the server (default `Asia/Kolkata`).

## Production

Every push to `main` builds the images, pushes them to GHCR and deploys them
(`.github/workflows/production.yml`).

Images are named `ghcr.io/<github owner>/<APP_NAME>-frontend` and `-backend`.

Required repository secrets: `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY`, `GHCR_USER`,
`GHCR_READ_TOKEN` (needs `read:packages`), `JWT_SECRET` and `MONGO_ROOT_PASSWORD`.

Optional: the secret `SUPERADMIN_PASSWORD` (12 to 72 letters, numbers, `_` or `-`) creates the
superadmin on the next deploy, and the variable `SUPERADMIN_EMAIL` changes the email from
`superadmin@admin.com`. Once the account exists the secret can be removed; changing it does not
change the account's password.

Generate `JWT_SECRET` and `MONGO_ROOT_PASSWORD` separately with `openssl rand -hex 32`. Changing `JWT_SECRET` later is
safe. `MONGO_ROOT_PASSWORD` is only applied when the database is first created: to change it
later, change it in MongoDB first, otherwise the backend can no longer connect.

Optional repository variable: `HTTP_PORT` (overrides the value in `.env`).

HTTPS: the first deploy gets a Let's Encrypt certificate for `DOMAIN`; the `certbot`
container renews it. DNS must point to the server, ports 80 and 443 must be open, and
public port 80 must reach this project's nginx.

On the server (replace `<APP_NAME>` with the value from `.env`):

    cd ~/<APP_NAME>
    docker compose -f docker-compose.prod.yml ps
    docker compose -f docker-compose.prod.yml logs -f
    docker compose -f docker-compose.prod.yml down

Create another admin:

    docker compose -f docker-compose.prod.yml exec backend node dist/scripts/createAdmin.js you@example.com "Your Name"

`down` keeps the database; `down -v` deletes it. There are no automatic database backups yet.

To roll back, set `IMAGE_TAG` in the server's `.env` to an older commit SHA, then run:

    docker compose -f docker-compose.prod.yml up -d
    docker compose -f docker-compose.prod.yml restart nginx
