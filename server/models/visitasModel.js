const db = require('../config/db');
const { encryptFields, decryptRows } = require('../utils/crypto');

// Campos clínicos/observacionales cifrados en reposo (AES-256-GCM)
const ENCRYPTED_VISIT_FIELDS = ['hallazgos', 'acciones_realizadas'];
const ENCRYPTED_FAMILY_FIELDS = ['responsable', 'calle'];

const Visitas = {
  initTable: () => {
    const query = `
      CREATE TABLE IF NOT EXISTS visitas_seguimiento (
        id INT AUTO_INCREMENT PRIMARY KEY,
        id_familia INT NOT NULL,
        id_usuario INT NULL,
        registrado_por VARCHAR(150) NULL,
        numero_visita INT NOT NULL DEFAULT 1,
        fecha_visita DATE NOT NULL,
        motivo VARCHAR(200) NOT NULL,
        hallazgos TEXT NULL,
        acciones_realizadas TEXT NULL,
        proxima_visita DATE NULL,
        estatus ENUM('Pendiente', 'En seguimiento', 'Cerrado') NOT NULL DEFAULT 'En seguimiento',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_visitas_familia (id_familia),
        INDEX idx_visitas_fecha (fecha_visita)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    db.query(query, (err) => {
      if (err) {
        console.error('⚠️ [BD] Error al verificar/crear tabla visitas_seguimiento:', err.message);
      } else {
        console.log('✅ [BD] Tabla `visitas_seguimiento` verificada / lista.');
      }
    });
  },

  getRecentFamilies: (callback) => {
    const query = `
      SELECT
        df.id,
        df.responsable,
        df.estado,
        df.municipio,
        df.integrantes,
        COUNT(v.id) AS total_visitas,
        MAX(v.fecha_visita) AS ultima_visita
      FROM datos_familiares df
      LEFT JOIN visitas_seguimiento v ON v.id_familia = df.id
      GROUP BY df.id, df.responsable, df.estado, df.municipio, df.integrantes
      ORDER BY df.id DESC
      LIMIT 100
    `;
    db.query(query, (err, rows) => callback(err, err ? rows : decryptRows(rows, ['responsable'])));
  },

  getFamilyById: (idFamilia, callback) => {
    const query = `
      SELECT id, responsable, estado, municipio, calle, exterior, integrantes
      FROM datos_familiares
      WHERE id = ?
      LIMIT 1
    `;
    db.query(query, [idFamilia], (err, rows) => callback(err, err ? rows : decryptRows(rows, ENCRYPTED_FAMILY_FIELDS)));
  },

  getByFamilyId: (idFamilia, callback) => {
    const query = `
      SELECT id, id_familia, id_usuario, registrado_por, numero_visita, fecha_visita,
             motivo, hallazgos, acciones_realizadas, proxima_visita, estatus, created_at
      FROM visitas_seguimiento
      WHERE id_familia = ?
      ORDER BY fecha_visita DESC, id DESC
    `;
    db.query(query, [idFamilia], (err, rows) => callback(err, err ? rows : decryptRows(rows, ENCRYPTED_VISIT_FIELDS)));
  },

  create: (rawData, callback) => {
    const data = encryptFields(rawData, ENCRYPTED_VISIT_FIELDS);
    const query = `
      INSERT INTO visitas_seguimiento (
        id_familia, id_usuario, registrado_por, numero_visita, fecha_visita,
        motivo, hallazgos, acciones_realizadas, proxima_visita, estatus
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [
      data.id_familia,
      data.id_usuario || null,
      data.registrado_por || null,
      data.numero_visita || 1,
      data.fecha_visita,
      data.motivo,
      data.hallazgos || null,
      data.acciones_realizadas || null,
      data.proxima_visita || null,
      data.estatus || 'En seguimiento'
    ];
    db.query(query, values, callback);
  },

  updateStatus: (id, estatus, callback) => {
    const query = 'UPDATE visitas_seguimiento SET estatus = ? WHERE id = ?';
    db.query(query, [estatus, id], callback);
  }
};

module.exports = Visitas;
