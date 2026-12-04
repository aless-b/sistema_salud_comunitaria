const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/usuarioModel');

const JWT_SECRET = process.env.JWT_SECRET || 'salud_comunitaria_jwt_secret_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

const authController = {
  // Registro público de nuevos usuarios (siempre con rol 'alumno')
  register: async (req, res) => {
    try {
      const { nombre, email, password } = req.body;

      // Validaciones básicas
      if (!nombre || !email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Nombre, correo electrónico y contraseña son campos obligatorios.'
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          error: 'La contraseña debe tener al menos 6 caracteres.'
        });
      }

      // Por seguridad, todo registro público se crea como 'alumno';
      // solo un administrador puede promover a 'profesor' o 'admin'.
      const rolNormalizado = 'alumno';

      const emailNormalizado = email.toLowerCase().trim();

      // Verificar si el correo ya existe
      Usuario.findByEmail(emailNormalizado, async (errEmail, existingUsers) => {
        if (errEmail) {
          console.error('[authController:register] Error al verificar correo:', errEmail);
          return res.status(500).json({ success: false, error: 'Error en la base de datos' });
        }

        if (existingUsers && existingUsers.length > 0) {
          return res.status(409).json({
            success: false,
            error: 'El correo electrónico ya se encuentra registrado.'
          });
        }

        // Encriptar contraseña con bcrypt (salt = 10)
        const hashedPassword = await bcrypt.hash(password, 10);

        // Guardar en la base de datos
        Usuario.create(
          {
            nombre: nombre.trim(),
            email: emailNormalizado,
            password: hashedPassword,
            rol: rolNormalizado
          },
          (errInsert, result) => {
            if (errInsert) {
              console.error('[authController:register] Error al insertar usuario:', errInsert);
              return res.status(500).json({ success: false, error: 'Error al registrar usuario en la base de datos' });
            }

            const newUserId = result.insertId;

            // Generar token JWT seguro
            const tokenPayload = {
              id: newUserId,
              nombre: nombre.trim(),
              email: emailNormalizado,
              rol: rolNormalizado
            };

            const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

            return res.status(201).json({
              success: true,
              message: 'Usuario registrado exitosamente',
              token,
              user: {
                id: newUserId,
                nombre: nombre.trim(),
                email: emailNormalizado,
                rol: rolNormalizado,
                created_at: new Date()
              }
            });
          }
        );
      });
    } catch (error) {
      console.error('[authController:register] Excepción:', error);
      res.status(500).json({ success: false, error: 'Error interno del servidor durante el registro.' });
    }
  },

  // Inicio de sesión seguro
  login: (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Por favor proporcione correo electrónico y contraseña.'
        });
      }

      const emailNormalizado = email.toLowerCase().trim();

      Usuario.findByEmail(emailNormalizado, async (err, users) => {
        if (err) {
          console.error('[authController:login] Error en BD:', err);
          return res.status(500).json({ success: false, error: 'Error en la base de datos' });
        }

        if (!users || users.length === 0) {
          return res.status(401).json({
            success: false,
            error: 'Credenciales inválidas: Correo o contraseña incorrectos.'
          });
        }

        const user = users[0];

        // Comparar contraseña en texto plano con el hash almacenado
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
          return res.status(401).json({
            success: false,
            error: 'Credenciales inválidas: Correo o contraseña incorrectos.'
          });
        }

        // Generar token JWT con payload
        const tokenPayload = {
          id: user.id,
          nombre: user.nombre,
          email: user.email,
          rol: user.rol
        };

        const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

        return res.json({
          success: true,
          message: 'Inicio de sesión exitoso',
          token,
          user: {
            id: user.id,
            nombre: user.nombre,
            email: user.email,
            rol: user.rol,
            created_at: user.created_at
          }
        });
      });
    } catch (error) {
      console.error('[authController:login] Excepción:', error);
      res.status(500).json({ success: false, error: 'Error interno del servidor durante el login.' });
    }
  },

  // Perfil del usuario autenticado
  me: (req, res) => {
    Usuario.findById(req.user.id, (err, users) => {
      if (err) {
        console.error('[authController:me] Error en BD:', err);
        return res.status(500).json({ success: false, error: 'Error al consultar usuario' });
      }

      if (!users || users.length === 0) {
        return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
      }

      res.json({
        success: true,
        user: users[0]
      });
    });
  },

  // Actualizar nombre del perfil propio
  updateProfile: (req, res) => {
    const nombre = (req.body.nombre || '').trim();
    if (nombre.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'El nombre debe tener al menos 2 caracteres.'
      });
    }

    Usuario.updateProfile(req.user.id, nombre, (err, result) => {
      if (err) {
        console.error('[authController:updateProfile] Error:', err);
        return res.status(500).json({ success: false, error: 'Error al actualizar el perfil' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
      }

      Usuario.findById(req.user.id, (errFind, users) => {
        if (errFind || !users || users.length === 0) {
          return res.json({ success: true, message: 'Perfil actualizado', user: { ...req.user, nombre } });
        }
        res.json({
          success: true,
          message: 'Nombre actualizado exitosamente',
          user: users[0]
        });
      });
    });
  },

  // Cambiar contraseña propia verificando la contraseña actual
  changePassword: async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          error: 'Debes proporcionar la contraseña actual y la nueva contraseña.'
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          error: 'La nueva contraseña debe tener al menos 6 caracteres.'
        });
      }

      Usuario.findByIdWithPassword(req.user.id, async (err, users) => {
        if (err) {
          console.error('[authController:changePassword] Error:', err);
          return res.status(500).json({ success: false, error: 'Error en la base de datos' });
        }
        if (!users || users.length === 0) {
          return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
        }

        const isMatch = await bcrypt.compare(currentPassword, users[0].password);
        if (!isMatch) {
          return res.status(401).json({
            success: false,
            error: 'La contraseña actual es incorrecta.'
          });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        Usuario.updatePassword(req.user.id, hashedPassword, (errUpdate) => {
          if (errUpdate) {
            console.error('[authController:changePassword] Error al guardar:', errUpdate);
            return res.status(500).json({ success: false, error: 'Error al actualizar la contraseña' });
          }

          res.json({
            success: true,
            message: 'Contraseña actualizada correctamente.'
          });
        });
      });
    } catch (error) {
      console.error('[authController:changePassword] Excepción:', error);
      res.status(500).json({ success: false, error: 'Error interno al cambiar la contraseña.' });
    }
  },

  // Listado de usuarios (Para profesores y admin)
  listUsers: (req, res) => {
    Usuario.getAll((err, users) => {
      if (err) {
        console.error('[authController:listUsers] Error:', err);
        return res.status(500).json({ success: false, error: 'Error al obtener usuarios' });
      }
      res.json({
        success: true,
        users: users || []
      });
    });
  },

  // Modificar rol de usuario (EXCLUSIVO ADMIN)
  updateRole: (req, res) => {
    const targetUserId = parseInt(req.params.id, 10);
    const { rol } = req.body;

    if (!targetUserId) {
      return res.status(400).json({ success: false, error: 'ID de usuario inválido' });
    }

    const rolNormalizado = (rol || '').toLowerCase().trim();
    const rolesPermitidos = ['alumno', 'profesor', 'admin'];

    if (!rolesPermitidos.includes(rolNormalizado)) {
      return res.status(400).json({
        success: false,
        error: `Rol inválido. Los roles permitidos son: ${rolesPermitidos.join(', ')}.`
      });
    }

    Usuario.updateRole(targetUserId, rolNormalizado, (err, result) => {
      if (err) {
        console.error('[authController:updateRole] Error:', err);
        return res.status(500).json({ success: false, error: 'Error al actualizar rol en la base de datos' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
      }

      res.json({
        success: true,
        message: `Rol de usuario actualizado exitosamente a [${rolNormalizado}]`
      });
    });
  },

  // Eliminar usuario (EXCLUSIVO ADMIN)
  deleteUser: (req, res) => {
    const targetUserId = parseInt(req.params.id, 10);

    if (!targetUserId) {
      return res.status(400).json({ success: false, error: 'ID de usuario inválido' });
    }

    // Evitar que el administrador se elimine a sí mismo
    if (req.user && req.user.id === targetUserId) {
      return res.status(400).json({
        success: false,
        error: 'Operación no permitida: No puedes eliminar tu propia cuenta en sesión.'
      });
    }

    Usuario.delete(targetUserId, (err, result) => {
      if (err) {
        console.error('[authController:deleteUser] Error:', err);
        return res.status(500).json({ success: false, error: 'Error al eliminar usuario' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
      }

      res.json({
        success: true,
        message: 'Usuario eliminado exitosamente'
      });
    });
  }
};

module.exports = authController;
