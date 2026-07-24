FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
# npm install (no ci): el lockfile generado en macOS omite opcionales de linux (bug conocido de npm)
RUN npm install --no-audit --no-fund

COPY . .

# NEXT_PUBLIC_* se inyecta en build; sobreescribir con --build-arg en despliegues reales
ARG NEXT_PUBLIC_API_URL=http://localhost:3001
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]
