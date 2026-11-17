const db = require('../config/db');

const Hogar = {
  create: (data, callback) => {
    const query = `
      INSERT INTO hogar (dormitorios, habitaciones, ventanas, cocina_separada, piso, pared, techo) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [
      data.dormitorios,
      data.habitaciones,
      data.ventanas,
      data.cocina_separada,
      data.piso,
      data.pared,
      data.techo
    ];

    db.query(query, values, callback);
  }
};

module.exports = Hogar;
