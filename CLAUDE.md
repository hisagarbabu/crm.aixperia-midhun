# CLAUDE.md

# Project Instructions – MERN Docker Application

## 1. Project Overview

This is a full-stack MERN application developed using Docker.

**Technology Stack:**

- Frontend: React.js, Vite, TypeScript
- UI Library: Material UI (MUI) *(planned)*
- State Management: Redux Toolkit + Redux Saga *(planned)*
- Backend: Node.js + Express.js, TypeScript
- Database: MongoDB *(planned)*
- Database ODM: Mongoose *(planned)*
- Containerization: Docker
- Container Orchestration: Docker Compose
- Web Server / Reverse Proxy: Nginx
- Version Control: Git + GitHub
- CI/CD: GitHub Actions
- Deployment: AWS EC2 (Ubuntu)

### Current State

The repository is still a starter template. The Docker, Nginx, HTTPS and deployment setup works, but the application is one React component (`frontend/src/App.tsx`) calling one Express route (`GET /api` in `backend/src/server.ts`).

Items marked *(planned)* are the chosen stack but are not installed yet. Add each one when a feature first needs it, and do not substitute an alternative. Remove the marker here once it is in place.

There is no test runner yet.

## 2. Project Architecture

The application follows a frontend and backend separation architecture.

Folders marked `*` do not exist yet. Create them when they are first needed.

```text
project-root/
│
├── frontend/
│   ├── src/
│   │   ├── app/ *
│   │   ├── features/ *
│   │   ├── components/ *
│   │   ├── layouts/ *
│   │   ├── pages/ *
│   │   ├── services/ *
│   │   ├── hooks/ *
│   │   ├── utils/ *
│   │   ├── assets/ *
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.sample
│   ├── Dockerfile
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/ *
│   │   ├── controllers/ *
│   │   ├── models/ *
│   │   ├── routes/ *
│   │   ├── middleware/ *
│   │   ├── services/ *
│   │   ├── utils/ *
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

Authentication is not implemented yet. When building it, follow secure practices:

- Use JWT authentication.
- Use HTTP-only cookies for access and refresh tokens.
- Never store authentication tokens in localStorage.
- Validate tokens through backend middleware.
- Implement refresh token handling.
- Keep authentication state in Redux.
- Create reusable authentication utilities.
- Protect private frontend routes.
- Never expose passwords or sensitive user information through API responses.
- Replace the open `cors()` call in `server.ts` with a specific origin and `credentials: true`; cookies do not work cross-origin without it.

## 6. Docker Guidelines

Docker is the primary development and deployment environment.

Maintain separate Docker Compose configurations:

### Development

File: `docker-compose.yml`

Requirements:

- Frontend development container.
- Backend development container.
- MongoDB container *(planned)*.
- Hot reload enabled.
- Use volume mounts for development.
- Keep node_modules inside Docker-managed volumes.
- Use environment variables for configuration.

### Production

File: `docker-compose.prod.yml`

Requirements:

- Frontend production container.
- Backend production container.
- MongoDB container with a persistent volume *(planned)*.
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

- **The root `.env` is committed to git.** It holds only non-secret project settings: `APP_NAME`, `COMPOSE_NAME`, `DOMAIN`, `APP_TITLE` and ports. Never put passwords, tokens or keys in it.
- Do not change `COMPOSE_NAME` on a live project: it creates new, empty volumes.
- Maintain the `.env.sample` files (root, `frontend/`, `backend/`) with variable names and placeholder values.
- Never commit actual credentials.
- Never hardcode API URLs, database URLs or secrets.
- Frontend variables exposed to the browser must use the Vite prefix (`VITE_`). They are public, so never put secrets in them.
- Backend environment variables must be accessed through `process.env`.

Example backend variables, for when MongoDB and authentication are added:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://mongo:27017/myapp
JWT_SECRET=your_secret
```

Inside Docker Compose, use the MongoDB service name as the hostname rather than localhost.

Neither Compose file passes environment variables to the backend yet. For local secrets, use `backend/.env` (ignored by git). For production, use GitHub Secrets and extend `production.yml` to pass them on; every deploy overwrites the server's `.env`, so manual edits there are lost.

## 8. API Development

- Use REST API architecture.
- Serve every route under `/api`. Nginx forwards only that path to the backend and keeps the prefix.
- Keep API routes organized by feature.
- Use consistent response structures.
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
Frontend + Backend (+ MongoDB, planned)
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
