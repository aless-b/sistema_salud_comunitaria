# Etapa 1: Compilación del frontend (React + Vite + Tailwind)
FROM node:20-alpine AS frontend-builder

WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci

COPY client/ ./
RUN npm run build

# Etapa 2: Imagen final ligera de producción (Node.js + Express + SPA)
FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production

# Instalar solo dependencias de producción del backend
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copiar código del servidor MVC y el frontend compilado
COPY index.js ./
COPY server/ ./server/
COPY --from=frontend-builder /app/client/dist ./client/dist

# Ejecutar con usuario sin privilegios (mínimo privilegio)
USER node

# Cloud Run / Azure Container Apps / Render inyectan PORT automáticamente
EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 5000) + '/').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "index.js"]
