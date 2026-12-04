const db = require('../config/db');
const { encrypt, decryptRows } = require('../utils/crypto');

// Campos de identificación y texto libre sensible cifrados en reposo (AES-256-GCM)
const ENCRYPTED_FIELDS = ['nombre', 'ocupacion', 'otraAdiccion', 'lugarAccidente', 'lugarViolencia'];

const Familiares = {
  createBatch: (familiares, callback) => {
    const query = `
      INSERT INTO familiares (
        id_familiares, nombre, edad, sexo, parentesco, escolaridad, estadoCivil, ocupacion, 
        cartillaVacunacion, covid1, covid2, otrasVacunas, vph, cancerMama, cancerProstata, 
        diabetesMellitus, hipertension, osteoporosis, displipidemia, hipotiroidismo, 
        agudezaVisual, agudezaAuditiva, peso, talla, imc, actividadFisica, deportePractica, 
        alteSalud, temporalidad, eduSalud, fuma, alcohol, drogas, automedica, otraAdiccion, 
        nutricion, desparasitacion, embarazada, trimestre, tipoEmbarazo, controlPrenatal, 
        lactancia, motivo, metodoPlan, its, accidente, lugarAccidente, lugarViolencia, id
      ) VALUES ?
    `;

    const values = familiares.map(familiar => [
      familiar.id_familiares,
      encrypt(familiar.nombre),
      familiar.edad,
      familiar.sexo,
      familiar.parentesco,
      familiar.escolaridad, 
      familiar.estadoCivil, 
      encrypt(familiar.ocupacion), 
      familiar.cartillaVacunacion, 
      familiar.covid1, 
      familiar.covid2, 
      familiar.otrasVacunas,
      familiar.vph,
      familiar.cancerMama,
      familiar.cancerProstata,
      familiar.diabetesMellitus,
      familiar.hipertension,
      familiar.osteoporosis,
      familiar.displipidemia,
      familiar.hipotiroidismo,
      familiar.agudezaVisual,
      familiar.agudezaAuditiva,
      familiar.peso,
      familiar.talla,
      familiar.imc,
      familiar.actividadFisica,
      familiar.deportePractica,
      familiar.alteSalud,
      familiar.temporalidad,
      familiar.eduSalud,
      familiar.fuma,
      familiar.alcohol,
      familiar.drogas,
      familiar.automedica,
      encrypt(familiar.otraAdiccion),
      familiar.nutricion,
      familiar.desparasitacion,
      familiar.embarazada,
      familiar.trimestre,
      familiar.tipoEmbarazo,
      familiar.controlPrenatal,
      familiar.lactancia,
      familiar.motivo,
      familiar.metodoPlan,
      familiar.its,
      familiar.accidente,
      encrypt(familiar.lugarAccidente),
      encrypt(familiar.lugarViolencia),
      familiar.id
    ]);

    db.query(query, [values], callback);
  },

  getLatestIdPf: (callback) => {
    const query = 'SELECT * FROM familiares ORDER BY id_familiares DESC LIMIT 1';
    db.query(query, (err, rows) => callback(err, err ? rows : decryptRows(rows, ENCRYPTED_FIELDS)));
  },

  getImcPromedio: (callback) => {
    const query = `
      SELECT df.estado, AVG(f.imc) AS imc_promedio
      FROM datos_familiares df
      JOIN familiares f ON df.id = f.id
      GROUP BY df.estado;
    `;
    db.query(query, callback);
  },

  getEnfermedades: (callback) => {
    const query = `
      SELECT 
        CASE 
          WHEN sexo = 'Mujer' AND edad BETWEEN 0 AND 9 THEN 'Mujeres 0-9 años'
          WHEN sexo = 'Mujer' AND edad BETWEEN 10 AND 18 THEN 'Mujeres 10-18 años'
          WHEN sexo = 'Mujer' AND edad BETWEEN 19 AND 40 THEN 'Mujeres 19-40 años'
          WHEN sexo = 'Mujer' AND edad BETWEEN 41 AND 60 THEN 'Mujeres 40-60 años'
          WHEN sexo = 'Mujer' AND edad > 60 THEN 'Mujeres 60 en adelante'
          WHEN sexo = 'Hombre' AND edad BETWEEN 0 AND 9 THEN 'Hombres 0-9 años'
          WHEN sexo = 'Hombre' AND edad BETWEEN 10 AND 18 THEN 'Hombres 10-18 años'
          WHEN sexo = 'Hombre' AND edad BETWEEN 19 AND 40 THEN 'Hombres 19-40 años'
          WHEN sexo = 'Hombre' AND edad BETWEEN 41 AND 60 THEN 'Hombres 40-60 años'
          WHEN sexo = 'Hombre' AND edad > 60 THEN 'Hombres 60 en adelante'
        END AS grupo_edad_sexo,
        COUNT(CASE WHEN vph = 'Sí' THEN 1 END) AS casos_vph,
        COUNT(CASE WHEN cancerMama = 'Sí' THEN 1 END) AS casos_cancer_mama,
        COUNT(CASE WHEN cancerProstata = 'Sí' THEN 1 END) AS casos_cancer_prostata,
        COUNT(CASE WHEN diabetesMellitus = 'Sí' THEN 1 END) AS casos_diabetes_mellitus,
        COUNT(CASE WHEN hipertension = 'Sí' THEN 1 END) AS casos_hipertension
      FROM familiares
      GROUP BY grupo_edad_sexo
      ORDER BY grupo_edad_sexo;
    `;
    db.query(query, callback);
  }
};

module.exports = Familiares;
