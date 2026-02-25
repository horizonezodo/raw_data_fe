
FROM node:20 AS builder

WORKDIR /app

COPY .eslintrc.json ./
COPY package*.json ./
COPY nx.json ./
COPY tsconfig.base.json ./

RUN npm install

COPY apps/mfe-bus-common ./apps/mfe-bus-common

COPY libs ./libs

RUN npx nx build mfe-bus-common --configuration=production

FROM nginx:alpine

WORKDIR /usr/share/nginx/html

COPY --from=builder /app/dist/apps/mfe-bus-common .

COPY mime.types /etc/nginx/mime.types

COPY default.conf /etc/nginx/conf.d/default.conf

COPY nginx.conf /etc/nginx

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
