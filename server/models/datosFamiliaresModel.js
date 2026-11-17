const db = require('../config/db');

const DatosFamiliares = {
  create: (data, callback) => {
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
    db.query(query, callback);
  }
};

module.exports = DatosFamiliares;
