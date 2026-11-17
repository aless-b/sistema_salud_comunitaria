const db = require('../config/db');

const Morbilidad = {
  createBatch: (personasEnfermas, callback) => {
    const query = `
      INSERT INTO morbilidad (
        edadEnfermo, sexoEnfermo, causaEnfermedad, tratamientoEnfermo,
        pobreza, vandalismo, violencia, faltaValores, adicciones, serviciosPublicos,
        ningunaNecesidad, otraNecesidad, id
      ) VALUES ?
    `;

    const values = personasEnfermas.map(enfermo => [
      enfermo.edadEnfermo,
      enfermo.sexoEnfermo,
      enfermo.causaEnfermedad,
      enfermo.tratamientoEnfermo,
      enfermo.pobreza,
      enfermo.vandalismo,
      enfermo.violencia,
      enfermo.faltaValores,
      enfermo.adicciones,
      enfermo.serviciosPublicos,
      enfermo.ningunaNecesidad,
      enfermo.otraNecesidad,
      enfermo.id
    ]);

    db.query(query, [values], callback);
  },

  getNecesidades: (callback) => {
    const query = `
      SELECT 
        (COUNT(CASE WHEN pobreza = 'SI' THEN 1 END)) as pobreza, 
        (COUNT(CASE WHEN vandalismo = 'SI' THEN 1 END)) as vandalismo,
        (COUNT(CASE WHEN violencia = 'SI' THEN 1 END)) as violencia, 
        (COUNT(CASE WHEN faltaValores = 'SI' THEN 1 END)) as faltaValores, 
        (COUNT(CASE WHEN adicciones = 'SI' THEN 1 END)) as adicciones, 
        (COUNT(CASE WHEN serviciosPublicos = 'SI' THEN 1 END)) as serviciosPublicos, 
        COUNT(*) AS total 
      FROM morbilidad;
    `;
    db.query(query, callback);
  },

  getPobrezaEnfermedad: (callback) => {
    const query = `
      SELECT
        mb.causaEnfermedad AS CausaEnfermedad,
        COUNT(mb.id_morbilidad) AS CasosEnfermedad,
        SUM(CASE WHEN mb.pobreza = 'Sí' THEN 1 ELSE 0 END) AS CasosRelacionadosConPobreza
      FROM
        morbilidad mb
      GROUP BY
        mb.causaEnfermedad
      ORDER BY
        CasosRelacionadosConPobreza DESC;
    `;
    db.query(query, callback);
  }
};

module.exports = Morbilidad;
