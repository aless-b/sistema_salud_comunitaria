const db = require('../config/db');

const Vacunas = {
  createPediatricoBatch: (pediatrico, callback) => {
    const query = `
      INSERT INTO pediatrico (
        bcg, hepatitisB, hexavalente1, hexavalente2, hexavalente3, hexavalente4, 
        rotavirus1, rotavirus2, neumococo1, neumococo2, neumococo3, influenza1, 
        influenza2, dpt, sabin, srp1, srp2, id_familiares
      ) VALUES ?
    `;

    const values = pediatrico.map(nino => [
      nino.bcg, nino.hepatitisB, nino.hexavalente1, nino.hexavalente2, nino.hexavalente3, nino.hexavalente4,
      nino.rotavirus1, nino.rotavirus2, nino.neumococo1, nino.neumococo2, nino.neumococo3,
      nino.influenza1, nino.influenza2, nino.dpt, nino.sabin, nino.srp1, nino.srp2, nino.id_familiares
    ]);

    db.query(query, [values], callback);
  },

  createAdultoBatch: (adulto, callback) => {
    const query = `
      INSERT INTO adulto (
        vphVacuna, td1, td2, td3, tdRefuerso, sararub, 
        influAdulto, neumoAdulto, hepatitisAdulto, id_familiares
      ) VALUES ?
    `;

    const values = adulto.map(persona => [
      persona.vphVacuna, persona.td1, persona.td2, persona.td3, persona.tdRefuerso,
      persona.sararub, persona.influAdulto, persona.neumoAdulto, persona.hepatitisAdulto || null, persona.id_familiares
    ]);

    db.query(query, [values], callback);
  },

  getPorcentajePediatrico: (callback) => {
    const query = `
      SELECT (COUNT(CASE 
        WHEN bcg = 'Sí' AND hepatitisB = 'Sí' AND 
            hexavalente1 = 'Sí' AND hexavalente2 = 'Sí' AND 
            hexavalente3 = 'Sí' AND hexavalente4 = 'Sí' AND 
            rotavirus1 = 'Sí' AND rotavirus2 = 'Sí' AND 
            neumococo1 = 'Sí' AND neumococo2 = 'Sí' AND 
            neumococo3 = 'Sí' AND influenza1 = 'Sí' AND 
            influenza2 = 'Sí' AND dpt = 'Sí' AND 
            sabin = 'Sí' AND srp1 = 'Sí' AND srp2 = 'Sí'
        THEN 1 
      END) ) as vacunados, COUNT(*) AS total 
      FROM pediatrico;
    `;
    db.query(query, callback);
  },

  getPorcentajeAdultos: (callback) => {
    const query = `
      SELECT (COUNT(CASE 
        WHEN f.covid1 = 'Sí' AND a.hepatitisAdulto = 'Sí' AND 
            f.covid2 = 'Sí' AND 
            a.td1 = 'Sí' AND a.td2 = 'Sí' AND 
            a.td3 = 'Sí' AND a.tdRefuerso = 'Sí' AND 
            a.influAdulto = 'Sí' AND a.vphVacuna = 'Sí' 
        THEN 1 
      END) ) as vacunados, COUNT(id_adulto) AS total 
      FROM adulto a 
      JOIN familiares f on f.id_familiares = a.id_familiares;
    `;
    db.query(query, callback);
  }
};

module.exports = Vacunas;
