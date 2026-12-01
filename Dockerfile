# Stage 1: Build React + Vite frontend
FROM node:22-alpine AS client-builder
WORKDIR /build/client

COPY client/package*.json ./
RUN npm install

COPY client/ ./
RUN npm run build

# Stage 2: Production Express server + static frontend
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY server/package*.json ./server/
RUN cd server && npm install --omit=dev

COPY server/ ./server/
COPY --from=client-builder /build/client/dist ./public/

EXPOSE 3000

CMD ["node", "server/src/index.js"]
