const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const routes = require('./routes');
const Usuario = require('./models/usuarioModel');
const { initSchema } = require('./config/initSchema');
const { ensureEncryptedColumns } = require('./config/encryptionMigration');

// Confiar en el primer proxy (Nginx, Cloudflare, Render, etc.) para detectar HTTPS
app.set('trust proxy', 1);

// Cabeceras de seguridad y redirección HTTPS opcional en tránsito
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  if (isHttps || process.env.FORCE_HTTPS === 'true') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  if (process.env.FORCE_HTTPS === 'true' && !isHttps) {
    return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
  }
  next();
});

// Middlewares
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Inicialización automática de las 12 tablas, columnas cifradas y usuarios iniciales
initSchema()
  .then(() => {
    Usuario.initTable();
    return ensureEncryptedColumns();
  })
  .catch((err) => {
    console.error('⚠️ [BD] Error inicializando esquema/cifrado:', err.message);
  });

// Logging sencillo en desarrollo
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Rutas API (disponibles en la raíz y bajo /api para máxima flexibilidad)
app.use('/', routes);
app.use('/api', routes);

// Servir la aplicación React compilada si existe (client/dist)
const clientDistPath = path.join(__dirname, '../client/dist');
app.use(express.static(clientDistPath));

// Fallback para SPA (Single Page Application de React)
app.get('*', (req, res, next) => {
  // Si la petición es para una ruta de API o un archivo estático no encontrado, dejar pasar
  if (req.url.startsWith('/api') || req.url.startsWith('/auth') || path.extname(req.path)) {
    return next();
  }
  res.sendFile(path.join(clientDistPath, 'index.html'), (err) => {
    if (err) {
      res.status(503).send('Frontend no compilado. Ejecute: npm run build');
    }
  });
});

module.exports = app;
