const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

// Rutas públicas de autenticación
router.post('/register', authController.register);
router.post('/login', authController.login);

// Rutas protegidas por JWT (perfil propio)
router.get('/me', authMiddleware.verifyToken, authController.me);
router.put('/me', authMiddleware.verifyToken, authController.updateProfile);
router.put('/me/password', authMiddleware.verifyToken, authController.changePassword);

// Ruta protegida por JWT: Visualización de usuarios (profesores y administradores)
router.get(
  '/users',
  authMiddleware.verifyToken,
  authMiddleware.requireRole('admin', 'profesor'),
  authController.listUsers
);

// Ruta protegida por JWT y Rol: Modificar rol de usuario (EXCLUSIVO ADMINISTRADOR)
router.put(
  '/users/:id/role',
  authMiddleware.verifyToken,
  authMiddleware.requireRole('admin'),
  authController.updateRole
);

// Ruta protegida por JWT y Rol: Eliminar usuario (EXCLUSIVO ADMINISTRADOR)
router.delete(
  '/users/:id',
  authMiddleware.verifyToken,
  authMiddleware.requireRole('admin'),
  authController.deleteUser
);

module.exports = router;
