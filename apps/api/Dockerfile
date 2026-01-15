FROM node:20-alpine AS base
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json

RUN npm install

COPY apps/api apps/api

WORKDIR /app/apps/api

CMD ["npm", "run", "start:dev"]
