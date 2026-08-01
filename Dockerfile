# Étape 1 — Build
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm config set legacy-peer-deps true && npm install

COPY . .
RUN npx prisma generate
RUN npm run build

# Étape 2 — Production
FROM node:22-alpine AS production

WORKDIR /app

COPY package*.json ./
RUN npm config set legacy-peer-deps true && npm install --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/generated ./generated
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy --schema=prisma/schema.prisma && node dist/src/main.js"]