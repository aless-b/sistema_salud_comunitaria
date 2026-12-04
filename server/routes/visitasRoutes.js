const express = require('express');
const router = express.Router();
const visitasController = require('../controllers/visitasController');
const { verifyToken } = require('../middlewares/authMiddleware');

// Todas las rutas de control de visitas requieren sesión autenticada
router.get('/hogares', verifyToken, visitasController.listarHogares);
router.get('/hogar/:idFamilia', verifyToken, visitasController.obtenerPorHogar);
router.post('/', verifyToken, visitasController.registrarVisita);
router.put('/:id/estatus', verifyToken, visitasController.actualizarEstatus);

module.exports = router;
