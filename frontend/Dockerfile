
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

RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]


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
FROM nginx:alpine AS production

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
