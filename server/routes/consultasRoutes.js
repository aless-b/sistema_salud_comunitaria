const express = require('express');
const router = express.Router();
const consultasController = require('../controllers/consultasController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

// Reportes: solo profesores y administradores
const guard = [verifyToken, requireRole('admin', 'profesor')];

// Mortalidad
router.get('/obtener-mortalidad', guard, consultasController.obtenerMortalidad);
router.get('/datos-mortalidad', guard, consultasController.datosMortalidad);
router.get('/edad-promedio-por-estado', guard, consultasController.edadPromedioPorEstado);

// Hábitos alimenticios
router.get('/promedio-comidas', guard, consultasController.promedioComidas);

// Familiares e IMC
router.get('/imc_promedio', guard, consultasController.imcPromedio);
router.get('/enfermedades', guard, consultasController.enfermedades);

// Vacunación y animales
router.get('/porcentaje-vacunados', guard, consultasController.porcentajeVacunados);
router.get('/animales-vacunados', guard, consultasController.animalesVacunados);
router.get('/porcentaje_adultos_vacunados', guard, consultasController.porcentajeAdultosVacunados);

// Morbilidad y servicios
router.get('/necesidades', guard, consultasController.necesidades);
router.get('/pobreza_servicios', guard, consultasController.pobrezaServicios);
router.get('/pobreza_enfermedad', guard, consultasController.pobrezaEnfermedad);

module.exports = router;
