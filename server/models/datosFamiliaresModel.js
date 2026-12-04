const db = require('../config/db');
const { encryptFields, decryptRows } = require('../utils/crypto');

// Campos con datos de identificación/domicilio cifrados en reposo (AES-256-GCM)
const ENCRYPTED_FIELDS = ['responsable', 'calle', 'exterior', 'manzana', 'religion', 'lugar_emigrados', 'motivo'];

const DatosFamiliares = {
  create: (rawData, callback) => {
    const data = encryptFields(rawData, ENCRYPTED_FIELDS);
    const query = `
      INSERT INTO datos_familiares (
        jurisdiccion, responsable, estado, municipio, calle, exterior, manzana, conformacion, integrantes, procedencia, religion, ss, dinero, no_emigrados, lugar_emigrados, motivo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      data.jurisdiccion,
      data.responsable,
      data.estado,
      data.municipio,
      data.calle,
      data.exterior,
      data.manzana,
      data.conformacion,
      data.integrantes,
      data.procedencia,
      data.religion,
      data.ss,
      data.dinero,
      data.no_emigrados,
      data.lugar_emigrados,
      data.motivo
    ];

    db.query(query, values, callback);
  },

  getLatestId: (callback) => {
    const query = 'SELECT * FROM datos_familiares ORDER BY id DESC LIMIT 1';
    db.query(query, (err, rows) => callback(err, err ? rows : decryptRows(rows, ENCRYPTED_FIELDS)));
  }
};

module.exports = DatosFamiliares;
