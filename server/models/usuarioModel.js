const db = require('../config/db');
const bcrypt = require('bcryptjs');

const Usuario = {
  // Inicialización de la tabla con campos: id, nombre, email, password, rol, created_at
  initTable: () => {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS usuarios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(150) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        rol ENUM('alumno', 'profesor', 'admin') NOT NULL DEFAULT 'alumno',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    db.query(createTableQuery, async (err) => {
      if (err) {
        console.error('⚠️ [BD] Error al verificar/crear tabla usuarios:', err.message);
        return;
      }
      console.log('✅ [BD] Tabla `usuarios` verificada / lista.');

      // Sembrar usuarios iniciales solo si SEED_DEFAULT_PASSWORD está definida en .env
      db.query('SELECT COUNT(*) as count FROM usuarios', async (errCount, results) => {
        if (!errCount && results[0]?.count === 0) {
          const defaultPwd = process.env.SEED_DEFAULT_PASSWORD;
          if (!defaultPwd) {
            console.log('ℹ️ [BD] Tabla usuarios vacía. Define SEED_DEFAULT_PASSWORD en .env para sembrar cuentas iniciales.');
            return;
          }
          try {
            const hashedDefaultPassword = await bcrypt.hash(defaultPwd, 10);
            const seedQuery = `
              INSERT INTO usuarios (nombre, email, password, rol) VALUES
              ('Administrador General', 'admin@salud.uaa.mx', ?, 'admin'),
              ('Dra. María González', 'profesor@salud.uaa.mx', ?, 'profesor'),
              ('Estudiante de Enfermería', 'alumno@salud.uaa.mx', ?, 'alumno');
            `;
            db.query(seedQuery, [hashedDefaultPassword, hashedDefaultPassword, hashedDefaultPassword], (errSeed) => {
              if (errSeed) {
                console.error('⚠️ [BD] Error al sembrar usuarios iniciales:', errSeed.message);
              } else {
                console.log('🌱 [BD] Usuarios iniciales sembrados (admin, profesor, alumno) usando SEED_DEFAULT_PASSWORD.');
              }
            });
          } catch (seedErr) {
            console.error('⚠️ [BD] Error generando hash para usuarios semilla:', seedErr.message);
          }
        }
      });
    });
  },

  // Buscar usuario por correo electrónico
  findByEmail: (email, callback) => {
    const query = 'SELECT * FROM usuarios WHERE email = ? LIMIT 1';
    db.query(query, [email], callback);
  },

  // Buscar usuario por ID (sin incluir contraseña en la respuesta)
  findById: (id, callback) => {
    const query = 'SELECT id, nombre, email, rol, created_at FROM usuarios WHERE id = ? LIMIT 1';
    db.query(query, [id], callback);
  },

  // Buscar usuario por ID incluyendo contraseña (para validación de cambio de clave)
  findByIdWithPassword: (id, callback) => {
    const query = 'SELECT id, nombre, email, password, rol, created_at FROM usuarios WHERE id = ? LIMIT 1';
    db.query(query, [id], callback);
  },

  // Registrar un nuevo usuario
  create: (userData, callback) => {
    const query = `
      INSERT INTO usuarios (nombre, email, password, rol)
      VALUES (?, ?, ?, ?)
    `;
    db.query(query, [userData.nombre, userData.email, userData.password, userData.rol || 'alumno'], callback);
  },

  // Obtener listado de usuarios (para administración)
  getAll: (callback) => {
    const query = 'SELECT id, nombre, email, rol, created_at FROM usuarios ORDER BY created_at DESC';
    db.query(query, callback);
  },

  // Actualizar nombre del perfil propio
  updateProfile: (id, nombre, callback) => {
    const query = 'UPDATE usuarios SET nombre = ? WHERE id = ?';
    db.query(query, [nombre, id], callback);
  },

  // Actualizar contraseña cifrada del usuario
  updatePassword: (id, hashedPassword, callback) => {
    const query = 'UPDATE usuarios SET password = ? WHERE id = ?';
    db.query(query, [hashedPassword, id], callback);
  },

  // Actualizar rol de un usuario (exclusivo admin)
  updateRole: (id, nuevoRol, callback) => {
    const query = 'UPDATE usuarios SET rol = ? WHERE id = ?';
    db.query(query, [nuevoRol, id], callback);
  },

  // Eliminar usuario (exclusivo admin)
  delete: (id, callback) => {
    const query = 'DELETE FROM usuarios WHERE id = ?';
    db.query(query, [id], callback);
  }
};

module.exports = Usuario;
