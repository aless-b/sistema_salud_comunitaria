const express = require('express');
const router = express.Router();
const censoController = require('../controllers/censoController');

// Sección 1: Datos familiares
router.post('/submit-form', censoController.submitForm);

// Sección 2: Hogar
router.post('/guardar_hogar', censoController.guardarHogar);

// Sección 2.2: Servicios Básicos
router.post('/guardar_servicios', censoController.guardarServicios);

// Sección 2.3: Animales y Mascotas
router.post('/guardar_animales', censoController.guardarAnimales);

// IDs para correlacionar secciones dependientes
router.post('/obtener_id', censoController.obtenerId);
router.get('/obtener_id', censoController.obtenerId); // Soporte GET adicional

router.post('/obtener_id_pf', censoController.obtenerIdPf);
router.get('/obtener_id_pf', censoController.obtenerIdPf); // Soporte GET adicional

// Sección 3.1: Mortalidad
router.post('/guardar_mortalidad', censoController.guardarMortalidad);

// Sección 3.2: Morbilidad
router.post('/guardar_morbilidad', censoController.guardarMorbilidad);

// Sección 4: Hábitos Alimenticios
router.post('/guardar_habitos', censoController.guardarHabitos);

// Sección 5: Familiares y Vacunas
router.post('/guardarFamiliares', censoController.guardarFamiliares);
router.post('/guardarVacunas', censoController.guardarVacunas);

module.exports = router;
