const db = require('../config/db');
const { encrypt, decryptRows } = require('../utils/crypto');

const Mortalidad = {
  createBatch: (personasFallecidas, callback) => {
    const query = `INSERT INTO mortalidad (edadFallecido, sexoFallecido, causaFallecido, id) VALUES ?`;
    const values = personasFallecidas.map(persona => [
      persona.edadFallecido,
      persona.sexoFallecido,
      encrypt(persona.causaFallecido),
      persona.id
    ]);
    db.query(query, [values], callback);
  },

  getAll: (callback) => {
    const query = 'SELECT * FROM mortalidad';
    db.query(query, (err, rows) => callback(err, err ? rows : decryptRows(rows, ['causaFallecido'])));
  },

  getByEstado: (callback) => {
    const query = `
      SELECT df.estado, COUNT(*) AS fallecidos
      FROM datos_familiares df
      JOIN mortalidad m ON df.id = m.id
      GROUP BY df.estado;
    `;
    db.query(query, callback);
  },

  getEdadPromedioPorEstado: (callback) => {
    const query = `
      SELECT 
        df.estado AS estado, 
        AVG(m.edadFallecido) AS edad_promedio
      FROM 
        datos_familiares df
      JOIN 
        mortalidad m 
      ON 
        df.id = m.id
      GROUP BY 
        df.estado
      ORDER BY 
        edad_promedio DESC;
    `;
    db.query(query, callback);
  }
};

module.exports = Mortalidad;
