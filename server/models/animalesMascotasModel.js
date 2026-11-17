const db = require('../config/db');

const AnimalesMascotas = {
  create: (data, callback) => {
    const query = `
      INSERT INTO animales_mascotas (
        fauna_nociva, animales_domesticos, animales_vacunados, expende_productos, permiso_reglamentario
      ) VALUES (?, ?, ?, ?, ?)
    `;
    const values = [
      data.fauna_nociva,
      data.animales_domesticos,
      data.animales_vacunados,
      data.expende_productos,
      data.permiso_reglamentario
    ];

    db.query(query, values, callback);
  },

  getAnimalesVacunados: (callback) => {
    const query = `
      SELECT (COUNT(CASE 
        WHEN animales_vacunados = 'SI'
        THEN 1 
      END) ) as vacunados, COUNT(*) AS total 
      FROM animales_mascotas;
    `;
    db.query(query, callback);
  }
};

module.exports = AnimalesMascotas;
