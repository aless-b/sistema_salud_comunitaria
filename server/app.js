const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const routes = require('./routes');
const Usuario = require('./models/usuarioModel');

// Middlewares
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Inicialización de la tabla de usuarios con encriptación y roles
Usuario.initTable();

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

// Servir archivos estáticos del proyecto original como respaldo
app.use(express.static(path.join(__dirname, '..')));

// Fallback para SPA (Single Page Application de React)
app.get('*', (req, res, next) => {
  // Si la petición es para una ruta de API o un archivo estático no encontrado, dejar pasar
  if (req.url.startsWith('/api') || req.url.startsWith('/auth') || path.extname(req.path)) {
    return next();
  }
  const reactIndex = path.join(clientDistPath, 'index.html');
  res.sendFile(reactIndex, (err) => {
    if (err) {
      // Si la build de React aún no está lista, servir el index.html original
      res.sendFile(path.join(__dirname, '../index.html'));
    }
  });
});

module.exports = app;
