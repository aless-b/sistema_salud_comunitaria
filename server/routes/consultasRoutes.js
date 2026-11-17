const express = require('express');
const router = express.Router();
const consultasController = require('../controllers/consultasController');

// Mortalidad
router.get('/obtener-mortalidad', consultasController.obtenerMortalidad);
router.get('/datos-mortalidad', consultasController.datosMortalidad);
router.get('/edad-promedio-por-estado', consultasController.edadPromedioPorEstado);

// Hábitos alimenticios
router.get('/promedio-comidas', consultasController.promedioComidas);

// Familiares e IMC
router.get('/imc_promedio', consultasController.imcPromedio);
router.get('/enfermedades', consultasController.enfermedades);

// Vacunación y animales
router.get('/porcentaje-vacunados', consultasController.porcentajeVacunados);
router.get('/animales-vacunados', consultasController.animalesVacunados);
router.get('/porcentaje_adultos_vacunados', consultasController.porcentajeAdultosVacunados);

// Morbilidad y servicios
router.get('/necesidades', consultasController.necesidades);
router.get('/pobreza_servicios', consultasController.pobrezaServicios);
router.get('/pobreza_enfermedad', consultasController.pobrezaEnfermedad);

module.exports = router;
