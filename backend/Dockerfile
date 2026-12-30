
# ==========================================
# Stage 1: Base
# ==========================================
FROM node:22-alpine AS base

WORKDIR /app

COPY package*.json ./


# ==========================================
# Stage 2: Development
# ==========================================
FROM base AS development

RUN npm ci

COPY . .

ENV NODE_ENV=development

EXPOSE 5000

CMD ["npm", "run", "dev"]


# ==========================================
# Stage 3: Build
# ==========================================
FROM base AS build

RUN npm ci

COPY . .

RUN npm run build


# ==========================================
# Stage 4: Production
# ==========================================
FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./

RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist

EXPOSE 5000

CMD ["node", "dist/server.js"]
