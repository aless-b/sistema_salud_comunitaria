const db = require('../config/db');

const ServiciosBasicos = {
  create: (data, callback) => {
    const query = `
      INSERT INTO servicios_basicos (
        tipo_combustible, luz, fuente_agua, agua_casa, agua_consumo, manos_comer, manos_wc, higiene_bucal, ducha, desecho, basura
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [
      data.tipo_combustible,
      data.luz,
      data.fuente_agua,
      data.agua_casa,
      data.agua_consumo,
      data.manos_comer,
      data.manos_wc,
      data.higiene_bucal,
      data.ducha,
      data.desecho,
      data.basura
    ];

    db.query(query, values, callback);
  },

  getPobrezaServicios: (callback) => {
    const query = `
      SELECT
        sb.fuente_agua AS FuenteAgua,
        sb.tipo_combustible AS TipoCombustible,
        sb.desecho AS ManejoDesechos,
        COUNT(mb.id_morbilidad) AS CasosPobreza
      FROM
        morbilidad mb
      JOIN
        datos_familiares df ON mb.id = df.id
      JOIN
        servicios_basicos sb ON df.id = sb.id
      WHERE
        mb.pobreza = 'Sí'
      GROUP BY
        sb.fuente_agua, sb.tipo_combustible, sb.desecho
      ORDER BY
        CasosPobreza DESC;
    `;
    db.query(query, callback);
  }
};

module.exports = ServiciosBasicos;
