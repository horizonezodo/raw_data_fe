# Shared Dockerfile for common app - Used by all environments
# Build arg: ENV_NAME (để copy environment.ts từ cicd/<env>/environment.ts nếu có)

# Stage 1: Build Angular app
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package files trước để tận dụng layer cache của Docker
COPY package*.json ./
COPY angular.json ./
COPY tsconfig*.json ./
COPY .npmrc ./.npmrc

RUN npm ci && \
    npm install @epas/core@latest && \
    echo "✅ Updated @epas/core to latest version"

# Copy common app code và config files
COPY src ./src
COPY public ./public
COPY webpack*.config.js ./

# Copy environment.ts từ environment config để replace file gốc (bắt buộc CI truyền ENV_NAME)
# File sẽ được chọn từ cicd/<env>/environment.ts nếu tồn tại
# Override file: src/environments/environment.ts
ARG ENV_NAME
# Copy toàn bộ thư mục cicd để chọn env an toàn lúc build
COPY cicd ./cicd-temp
RUN if [ -z "${ENV_NAME}" ]; then \
  echo "❌ ENV_NAME is required. Pass --build-arg ENV_NAME=<env> (e.g., epas-demo)"; exit 1; \
  elif [ -f ./cicd-temp/${ENV_NAME}/environment.ts ]; then \
  cp ./cicd-temp/${ENV_NAME}/environment.ts src/environments/environment.ts && \
  echo "✅ Replaced environment.ts in src/environments/environment.ts for ${ENV_NAME}"; \
  else \
  echo "ℹ️  No custom environment.ts found for ${ENV_NAME}, using default"; \
  fi && \
  rm -rf ./cicd-temp

# Build Angular app
RUN npm run build -- --configuration=production

# Stage 2: Nginx serve static
FROM nginx:alpine

WORKDIR /usr/share/nginx/html

# Copy build output
COPY --from=builder /app/dist/fe-common ./

# Copy nginx config - shared files from repo root
COPY mime.types /etc/nginx/mime.types
COPY default.conf /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]