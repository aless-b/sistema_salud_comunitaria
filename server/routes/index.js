const express = require('express');
const router = express.Router();
const censoRoutes = require('./censoRoutes');
const consultasRoutes = require('./consultasRoutes');
const authRoutes = require('./authRoutes');

// Rutas de autenticación
router.use('/auth', authRoutes);

// Rutas operativas de censo y consultas
router.use('/', censoRoutes);
router.use('/', consultasRoutes);

module.exports = router;
