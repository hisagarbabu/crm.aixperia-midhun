# CLAUDE.md

# Project Instructions – MERN Docker Application

## 1. Project Overview

This is a full-stack MERN application developed using Docker.

**Technology Stack:**

- Frontend: React.js, Vite, TypeScript
- UI Library: Material UI (MUI)
- State Management: Redux Toolkit + Redux Saga
- Backend: Node.js + Express.js, TypeScript
- Database: MongoDB
- Database ODM: Mongoose
- Containerization: Docker
- Container Orchestration: Docker Compose
- Web Server / Reverse Proxy: Nginx
- Version Control: Git + GitHub
- CI/CD: GitHub Actions
- Deployment: AWS EC2 (Ubuntu)

### Current State

The team project tracker is in place: log tasks, dashboard, projects with schedules, CRM, calendar, queries and team, on top of Docker, HTTPS, deployment, MongoDB and sign-in. The layout is the client's design, so keep it as it is unless asked.

- Pages are at `/:scope/:feature` (`/all/log`, `/sales/dashboard`). `MainLayout` opens the live stream; `FeaturePage` picks the page.
- All records are in the `workspace` Redux slice. `GET /api/workspace/stream` (server-sent events) sends a snapshot, then every change. Read them with `useWorkspace()` and change them with `useWorkspaceActions()`.
- The backend decides who sees what in `services/visibility.ts` and publishes changes through `services/changeBus.ts`. The bus is in memory, so run one backend container.
- MUI components are themed in `app/theme.ts`; the layout classes are in `styles/design.css`.
- Expiry reminders are shown in the app only. Nothing is sent by email.

There is no test runner yet.

## 2. Project Architecture

The application follows a frontend and backend separation architecture.

Folders marked `*` do not exist yet. Create them when they are first needed.

```text
project-root/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── features/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── assets/ *
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.sample
│   ├── Dockerfile
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── scripts/           # Command-line tasks, e.g. seedSuperadmin, seedSampleData
│   │   ├── utils/
│   │   └── server.ts
│   ├── .env.sample
│   ├── Dockerfile
│   └── package.json
│
├── nginx/
│   ├── bootstrap.prod.conf    # HTTP only, used until the first certificate exists
│   └── default.prod.conf      # HTTPS
│
├── .github/workflows/
│   ├── ci.yml                 # Pull requests to main
│   └── production.yml         # Push to main: build and deploy
│
├── docker-compose.yml         # Development
├── docker-compose.prod.yml    # Production
├── .env                       # Committed project settings, no secrets
├── .env.sample
└── CLAUDE.md
```

Follow the existing project structure. Do not create unnecessary folders or restructure existing code without a valid reason.

## 3. Frontend Development Guidelines

- Use functional React components and React Hooks.
- Use TypeScript for type safety.
- Use Material UI for UI components.
- Use Redux Toolkit for global state management.
- Use Redux Saga for asynchronous operations.
- Do not introduce Redux Thunk.
- Keep components reusable and maintainable.
- Separate business logic from UI components.
- Use custom hooks for reusable logic.
- Avoid unnecessary component re-rendering.
- Follow responsive design principles.
- Maintain pixel-perfect UI implementation.
- Use proper TypeScript interfaces and types.
- Avoid using `any` unless absolutely necessary.

## 4. Backend Development Guidelines

- Use Node.js and Express.js.
- Use TypeScript.
- Follow MVC architecture.
- Keep controllers, services, routes and models separated.
- Use Mongoose for MongoDB operations.
- Implement centralized error-handling middleware.
- Use async/await for asynchronous operations.
- Validate incoming API requests.
- Keep sensitive information in environment variables.
- Never expose database credentials or JWT secrets.
- Use proper HTTP status codes.
- Implement authentication and authorization middleware where required.

## 5. Authentication Guidelines

How it works now:

- `POST /api/auth/login` sets two HTTP-only cookies: a JWT access token (15 minutes) and a random refresh token (7 days). MongoDB stores only the hash of the refresh token.
- `POST /api/auth/refresh` issues a new access token. `apiClient.ts` calls it automatically after a 401.
- `PUT /api/auth/password` changes your own password. Someone with a temporary password must do this first (`mustChangePassword`).
- `POST /api/auth/logout` deletes the session. `GET /api/auth/me` returns the signed-in user.
- Protect backend routes with `authenticate` and `authorize('admin')`, and pages by placing them inside `ProtectedRoute` in `App.tsx`.
- Roles: `superadmin`, `admin` and `user`. `authorize(...)` always allows `superadmin`.
- There is no public sign-up. The superadmin is seeded (see section 13). Admins give other people logins on the Team tab, or use the `createAdmin` script (see `README.md`).

Follow secure practices:

- Use JWT authentication.
- Use HTTP-only cookies for access and refresh tokens.
- Never store authentication tokens in localStorage.
- Validate tokens through backend middleware.
- Implement refresh token handling.
- Keep authentication state in Redux.
- Create reusable authentication utilities.
- Protect private frontend routes.
- Never expose passwords or sensitive user information through API responses.

## 6. Docker Guidelines

Docker is the primary development and deployment environment.

Maintain separate Docker Compose configurations:

### Development

File: `docker-compose.yml`

Requirements:

- Frontend development container.
- Backend development container.
- MongoDB container.
- Hot reload enabled.
- Use volume mounts for development.
- Keep node_modules inside Docker-managed volumes.
- Use environment variables for configuration.

### Production

File: `docker-compose.prod.yml`

Requirements:

- Frontend production container.
- Backend production container.
- MongoDB container with a persistent volume.
- Nginx reverse proxy.
- Certbot container for certificate renewal.
- Use production builds.
- Use Docker networks.
- Avoid exposing internal service ports unnecessarily. Only Nginx publishes ports.
- Configure restart policies.
- Never include secrets in Docker images.

### Docker Commands

Start development (frontend on `http://localhost:5173`, backend on `http://localhost:5000/api`):

```bash
docker compose up -d --build
```

Stop development:

```bash
docker compose down
```

After changing dependencies in `package.json`, also renew the `node_modules` volumes:

```bash
docker compose up -d --build --renew-anon-volumes
```

View containers and logs:

```bash
docker compose ps
docker compose logs -f
```

Production is deployed by GitHub Actions (see section 11). `docker-compose.prod.yml` pulls images from GHCR and has no `build` section, so `--build` does nothing there. On the server, in `~/<APP_NAME>`:

```bash
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f
```

### Checks Without Docker

```bash
cd frontend && npm run build    # Type check and build
cd frontend && npm run lint     # oxlint
cd backend && npm run build     # Type check and build
```

## 7. Environment Variables

- **The root `.env` is committed to git.** It holds only non-secret project settings: `APP_NAME`, `COMPOSE_NAME`, `DOMAIN`, `APP_TITLE`, `APP_TIMEZONE` and ports. Never put passwords, tokens or keys in it.
- Do not change `COMPOSE_NAME` on a live project: it creates new, empty volumes.
- Maintain the `.env.sample` files (root, `frontend/`, `backend/`) with variable names and placeholder values.
- Never commit actual credentials.
- Never hardcode API URLs, database URLs or secrets.
- Frontend variables exposed to the browser must use the Vite prefix (`VITE_`). They are public, so never put secrets in them.
- Backend environment variables must be accessed through `process.env`.

Backend variables are validated in `backend/src/config/env.ts`; add new ones there.

| Variable | Development | Production |
| --- | --- | --- |
| `JWT_SECRET` | `backend/.env` (ignored by git) | GitHub Secret |
| `MONGO_ROOT_PASSWORD` | Not used | GitHub Secret |
| `SUPERADMIN_PASSWORD` | `backend/.env` | GitHub Secret (optional) |
| `SUPERADMIN_EMAIL` | `backend/.env` | GitHub variable (optional) |
| `MONGO_URI`, `CORS_ORIGIN`, `PORT`, `APP_TIMEZONE` | `docker-compose.yml` | `docker-compose.prod.yml` |

Inside Docker Compose, use the MongoDB service name (`mongo`) as the hostname rather than localhost.

To add a production secret, add it to `production.yml` (both the check and the copy step) and to `docker-compose.prod.yml`. Every deploy overwrites the server's `.env`, so manual edits there are lost.

## 8. API Development

- Use REST API architecture.
- Serve every route under `/api`. Nginx forwards only that path to the backend and keeps the prefix.
- Keep API routes organized by feature.
- Use consistent response structures: `{ success: true, data }` or `{ success: false, message }`.
- Implement proper request validation.
- Handle errors centrally.
- Use appropriate HTTP methods.

Example:

```text
GET     /api/users
GET     /api/users/:id
POST    /api/users
PUT     /api/users/:id
DELETE  /api/users/:id
```

## 9. Code Quality Standards

- Write clean, readable and maintainable code.
- Follow DRY principles.
- Avoid unnecessary dependencies.
- Avoid duplicate business logic.
- Use meaningful variable and function names.
- Keep functions focused on a single responsibility.
- Follow existing naming conventions.
- Do not modify unrelated files.
- Do not remove existing functionality when implementing new features.
- Maintain backward compatibility where possible.

## 10. Working Instructions for Claude

Before implementing any feature:

1. Understand the existing project structure.
2. Inspect relevant files before making changes.
3. Understand existing components, services and API integrations.
4. Follow the existing architecture and coding conventions.
5. Identify which files need modifications.
6. Explain the proposed changes briefly.

Then:

7. Implement changes without affecting unrelated functionality.
8. Check for TypeScript errors and build issues.
9. Verify Docker compatibility.
10. Summarize the files modified and explain the changes.

### Important Rules

- Do not rewrite the entire project when a small modification is sufficient.
- Do not create duplicate components or services.
- Do not change package versions without a valid reason.
- Do not replace Redux Saga with Redux Thunk.
- Do not introduce a UI library other than MUI.
- Do not modify Docker configurations unnecessarily.
- Do not expose secrets or credentials.
- Do not push to `main` unless asked: every push deploys to production.
- Ask for clarification before making significant architectural changes.

## 11. Deployment Guidelines

The application is deployed on an AWS EC2 Ubuntu instance.

Deployment architecture:

```text
GitHub Repository (push to main)
       |
       v
GitHub Actions
       |
       v
Build Docker Images
       |
       v
GitHub Container Registry
       |
       v
AWS EC2 Instance
       |
       v
Docker Compose
       |
       v
Nginx
       |
       v
Frontend + Backend + MongoDB
```

- Use GitHub Actions for CI/CD.
- Store deployment credentials in GitHub Secrets.
- Use GitHub Container Registry (GHCR) for Docker images.
- Pull updated images on the EC2 instance.
- Restart services using Docker Compose.
- Use Nginx for reverse proxy configuration.
- Maintain HTTPS using Let's Encrypt certificates (issued on first deploy, renewed by Certbot).
- Keep `__DOMAIN__` in the Nginx configs as is; the deploy workflow fills it in from `.env`.

See `README.md` for required secrets, server commands and rollback.

## 12. General Instruction

Always act as a senior MERN stack developer and software architect.

Prioritize:

1. Clean architecture.
2. Security.
3. Performance.
4. Scalability.
5. Reusable components.
6. Maintainability.
7. Responsive UI/UX.
8. Docker compatibility.
9. Production-ready implementation.

When explaining technical concepts, provide simple explanations and practical examples.

Always understand the existing implementation before suggesting or applying changes.

## 13. Superadmin Database Seeding

The application must support automatic Superadmin account creation through a database seeding mechanism.

### Default Superadmin Details

- Email: `superadmin@admin.com`
- Password: Read from `SUPERADMIN_PASSWORD` environment variable.
- Role: `superadmin`

### Seeding Requirements

1. Create a dedicated database seeder for the Superadmin account.
2. Check whether the Superadmin account already exists before creating it.
3. Avoid creating duplicate Superadmin accounts.
4. Hash the password securely using bcrypt.
5. Never store plain-text passwords in MongoDB.
6. Use environment variables for sensitive credentials.
7. Ensure the seeder can be executed independently.
8. Make the seeding process idempotent.
9. Do not expose Superadmin credentials through API responses or logs.
10. Ensure the Superadmin role has the appropriate administrative permissions.

### Environment Variables

```env
SUPERADMIN_EMAIL=superadmin@admin.com
SUPERADMIN_PASSWORD=your_secure_password
```

### Expected Behaviour

When the database seeder runs:

- If the Superadmin account does not exist, create it.
- If the account already exists, do not create another one.
- Store the password as a secure hash.
- Assign the Superadmin role.
- Report the seeding result without printing the password.

### Implementation

- The logic is in `backend/src/services/superadminSeeder.ts`. It runs every time the backend starts.
- Run it on its own with `docker compose exec backend npm run seed:superadmin`, or on the server with `docker compose -f docker-compose.prod.yml exec backend node dist/scripts/seedSuperadmin.js`.
- It never changes an existing user: it does not reset the password, and does not promote a user who already has the email.
- The placeholder password above is rejected at startup.

### Important

Claude must inspect the existing User model, authentication system, role structure, and database configuration before changing the seeder.

Do not create duplicate models or change the existing authentication architecture unnecessarily.
