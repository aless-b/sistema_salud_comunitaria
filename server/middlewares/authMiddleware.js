const jwt = require('jsonwebtoken');

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET no definida o demasiado corta en las variables de entorno (.env).');
  }
  return secret;
}

const authMiddleware = {
  getJwtSecret,

  // Middleware para verificar que la petición tenga un token JWT válido
  verifyToken: (req, res, next) => {
    const authHeader = req.headers['authorization'] || req.headers['x-access-token'];

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        error: 'Acceso no autorizado: No se proporcionó token de autenticación'
      });
    }

    const parts = authHeader.split(' ');
    const token = parts.length === 2 && parts[0] === 'Bearer' ? parts[1] : authHeader;

    let secret;
    try {
      secret = getJwtSecret();
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }

    jwt.verify(token, secret, (err, decoded) => {
      if (err) {
        return res.status(403).json({
          success: false,
          error: 'Token inválido o expirado. Por favor inicie sesión nuevamente.'
        });
      }

      // Adjuntar información del usuario decodificado a la petición
      req.user = decoded;
      next();
    });
  },

  // Middleware para autorizar según uno o más roles permitidos ('alumno', 'profesor', 'admin')
  requireRole: (...allowedRoles) => {
    return (req, res, next) => {
      if (!req.user || !req.user.rol) {
        return res.status(401).json({
          success: false,
          error: 'No autenticado'
        });
      }

      if (!allowedRoles.includes(req.user.rol)) {
        return res.status(403).json({
          success: false,
          error: `Acceso restringido: Se requiere rol de [${allowedRoles.join(', ')}]. Tu rol actual es [${req.user.rol}].`
        });
      }

      next();
    };
  }
};

module.exports = authMiddleware;
