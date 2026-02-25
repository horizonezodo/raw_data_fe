# Stage 1: Build Angular app
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files trước để tận dụng layer cache của Docker
COPY .eslintrc.json ./
COPY package*.json ./
COPY nx.json ./
COPY tsconfig.base.json ./

RUN npm ci

# Copy source code
COPY . .

# Sử dụng BuildKit cache cho Nx
RUN --mount=type=cache,target=/app/.nx/cache \
    npx nx build mfe-bus-common --configuration=epas-dev --skip-nx-cache=true


# Stage 2: Nginx serve static
FROM nginx:alpine

WORKDIR /usr/share/nginx/html

# Copy build output
COPY --from=builder /app/dist/apps/mfe-bus-common ./

# Copy nginx config
COPY mime.types /etc/nginx/mime.types
COPY default.conf /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
