const db = require('../config/db');

const HabitosAlimenticios = {
  createBatch: (alimentacion, callback) => {
    const query = `
      INSERT INTO habitos_alimenticios (
        frutas_verduras, cereales, leguminosas, garrafon, comidas, comer_tele, comer_reunion, comer_colaciones, comida_fuerte, id
      ) VALUES ?
    `;

    const values = alimentacion.map(alimento => [
      alimento.frutas_verduras,
      alimento.cereales, 
      alimento.leguminosas, 
      alimento.garrafon, 
      alimento.comidas,
      alimento.comer_tele, 
      alimento.comer_reunion, 
      alimento.comer_colaciones, 
      alimento.comida_fuerte, 
      alimento.id
    ]);

    db.query(query, [values], callback);
  },

  getPromedioComidas: (callback) => {
    const query = `
      SELECT df.estado, AVG(ha.comidas) AS promedio_comidas
      FROM datos_familiares df
      JOIN habitos_alimenticios ha ON df.id = ha.id
      GROUP BY df.estado;
    `;
    db.query(query, callback);
  }
};

module.exports = HabitosAlimenticios;
