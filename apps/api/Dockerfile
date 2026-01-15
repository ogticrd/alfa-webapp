FROM node:20-slim AS base
WORKDIR /app

RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json

RUN npm install

COPY apps/api apps/api

WORKDIR /app/apps/api

RUN npx prisma generate

CMD ["npm", "run", "start:dev"]
