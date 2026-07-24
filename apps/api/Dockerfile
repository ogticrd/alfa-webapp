FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY tsconfig.json nest-cli.json ./
COPY src ./src
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3001

# Migraciones + seed idempotente (upsert) antes de arrancar
CMD ["sh", "-c", "npx prisma migrate deploy && npm run seed && node dist/main.js"]
