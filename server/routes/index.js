const express = require('express');
const router = express.Router();
const censoRoutes = require('./censoRoutes');
const consultasRoutes = require('./consultasRoutes');
const authRoutes = require('./authRoutes');
const visitasRoutes = require('./visitasRoutes');

// Rutas de autenticación
router.use('/auth', authRoutes);

// Rutas de formularios de control y seguimiento por hogar
router.use('/visitas', visitasRoutes);

// Rutas operativas de censo y consultas
router.use('/', censoRoutes);
router.use('/', consultasRoutes);

module.exports = router;
