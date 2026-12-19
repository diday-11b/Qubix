# syntax=docker/dockerfile:1
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json ./frontend/package.json
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY vercel.json ./
COPY frontend/ ./frontend/
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080
COPY --from=build /app/vercel.json ./vercel.json
COPY --from=build /app/frontend/dist ./frontend/dist
COPY --from=build /app/frontend/scripts/preview.mjs /app/frontend/scripts/browser-config.mjs ./frontend/scripts/
USER node
EXPOSE 8080
CMD ["node", "frontend/scripts/preview.mjs"]
