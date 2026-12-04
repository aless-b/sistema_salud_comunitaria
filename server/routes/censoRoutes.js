const express = require('express');
const router = express.Router();
const censoController = require('../controllers/censoController');
const { verifyToken } = require('../middlewares/authMiddleware');

// Sección 1: Datos familiares
router.post('/submit-form', verifyToken, censoController.submitForm);

// Sección 2: Hogar
router.post('/guardar_hogar', verifyToken, censoController.guardarHogar);

// Sección 2.2: Servicios Básicos
router.post('/guardar_servicios', verifyToken, censoController.guardarServicios);

// Sección 2.3: Animales y Mascotas
router.post('/guardar_animales', verifyToken, censoController.guardarAnimales);

// IDs para correlacionar secciones dependientes
router.post('/obtener_id', verifyToken, censoController.obtenerId);
router.get('/obtener_id', verifyToken, censoController.obtenerId); // Soporte GET adicional

router.post('/obtener_id_pf', verifyToken, censoController.obtenerIdPf);
router.get('/obtener_id_pf', verifyToken, censoController.obtenerIdPf); // Soporte GET adicional

// Sección 3.1: Mortalidad
router.post('/guardar_mortalidad', verifyToken, censoController.guardarMortalidad);

// Sección 3.2: Morbilidad
router.post('/guardar_morbilidad', verifyToken, censoController.guardarMorbilidad);

// Sección 4: Hábitos Alimenticios
router.post('/guardar_habitos', verifyToken, censoController.guardarHabitos);

// Sección 5: Familiares y Vacunas
router.post('/guardarFamiliares', verifyToken, censoController.guardarFamiliares);
router.post('/guardarVacunas', verifyToken, censoController.guardarVacunas);

module.exports = router;
