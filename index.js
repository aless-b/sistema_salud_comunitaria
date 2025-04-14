const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const path = require('path');
const app = express();
require('dotenv').config();

// Middleware para parsear el cuerpo de las solicitudes
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Ruta principal para seccion1.html (ejemplo)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'menu.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'seccion1.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'seccion2.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'seccion2.2.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'seccion2.3.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'seccion3.1.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'seccion3.2.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'seccion4.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'seccion5.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'mortalidad.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'habitos_alimenticios.html'));
});

// Middleware para servir archivos estáticos (HTML, CSS, JS)
app.use(express.static(path.join(__dirname)));



// Configuración de la base de datos
const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: 'Comunidad'
});

// Conectar a la base de datos
connection.connect((err) => {
  if (err) {
    console.error('Error conectando a la base de datos:', err.stack);
    return;
  }
  console.log('Conectado a la base de datos con el ID:', connection.threadId);
});

// Ruta para manejar el formulario
app.post('/submit-form', (req, res) => {
  console.log('Datos recibidos:', req.body); // Imprime los datos recibidos en la consola

  const { jurisdiccion, responsable, estado, municipio, calle, exterior, manzana, conformacion, integrantes, procedencia, religion, ss, dinero, no_emigrados, lugar_emigrados, motivo } = req.body;

  const query = `
    INSERT INTO datos_familiares (
      jurisdiccion, responsable, estado, municipio, calle, exterior, manzana, conformacion, integrantes, procedencia, religion, ss, dinero, no_emigrados, lugar_emigrados, motivo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [jurisdiccion, responsable, estado, municipio, calle, exterior, manzana, conformacion, integrantes, procedencia, religion, ss, dinero, no_emigrados, lugar_emigrados, motivo];

  connection.query(query, values, (error, results) => {
    if (error) {
      console.error('Error al insertar los datos:', error);
      res.status(500).send('Error en la base de datos');
    } else {
      res.redirect('/seccion2.html');
    }
  });
});
app.post('/guardar_hogar', (req, res) => {
  const { dormitorios, habitaciones, ventanas, cocina_separada, piso, pared, techo } = req.body;

  const hogarQuery = `INSERT INTO hogar (dormitorios, habitaciones, ventanas, cocina_separada, piso, pared, techo) 
                      VALUES (?, ?, ?, ?, ?, ?, ?)`;
  console.log('Datos recibidos:', req.body);
  connection.query(hogarQuery, [dormitorios, habitaciones, ventanas, cocina_separada, piso, pared, techo], (err, results) => {
    if (err) {
      console.error('Error al insertar datos en la tabla hogar: ', err);
      res.status(500).send('Error al guardar los datos de la sección hogar');
      return;
    }
    res.redirect('/seccion2.2.html');
  });
});

// Ruta para manejar el formulario de la sección "Servicios Básicos"
app.post('/guardar_servicios', (req, res) => {
  const { tipo_combustible, luz, fuente_agua, agua_casa, agua_consumo, manos_comer, manos_wc, higiene_bucal, ducha, desecho, basura } = req.body;

  const serviciosQuery = `INSERT INTO servicios_basicos (tipo_combustible, luz, fuente_agua, agua_casa, agua_consumo, manos_comer, manos_wc, higiene_bucal, ducha, desecho, basura)
                          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  connection.query(serviciosQuery, [tipo_combustible, luz, fuente_agua, agua_casa, agua_consumo, manos_comer, manos_wc, higiene_bucal, ducha, desecho, basura], (err, results) => {
    if (err) {
      console.error('Error al insertar datos en la tabla servicios_basicos: ', err);
      res.status(500).send('Error al guardar los datos de la sección servicios básicos');
      return;
    }
    res.redirect('/seccion2.3.html');
  });
});

// Ruta para manejar el formulario de la sección "Animales y Mascotas"
app.post('/guardar_animales', (req, res) => {
  const { fauna_nociva, animales_domesticos, animales_vacunados, expende_productos, permiso_reglamentario } = req.body;

  const animalesQuery = `INSERT INTO animales_mascotas (fauna_nociva, animales_domesticos, animales_vacunados, expende_productos, permiso_reglamentario)
                          VALUES (?, ?, ?, ?, ?)`;

  connection.query(animalesQuery, [fauna_nociva, animales_domesticos, animales_vacunados, expende_productos, permiso_reglamentario], (err, results) => {
    if (err) {
      console.error('Error al insertar datos en la tabla animales_mascotas: ', err);
      res.status(500).send('Error al guardar los datos de la sección animales y mascotas');
      return;
    }
    res.redirect('/seccion3.1.html');
  });
});



app.post('/guardar_mortalidad', (req, res) => {
  const { personasFallecidas } = req.body; // Array de fallecidos

  if (!Array.isArray(personasFallecidas)) {
    return res.status(400).send('Los datos enviados no son válidos');
  }

  const mortalidadQuery = `INSERT INTO mortalidad (edadFallecido, sexoFallecido, causaFallecido, id) VALUES ?`;
  
  // Prepara los datos para la consulta
  const values = personasFallecidas.map(persona => [
    persona.edadFallecido,
    persona.sexoFallecido,
    persona.causaFallecido,
    persona.id
  ]);

  connection.query(mortalidadQuery, [values], (err, results) => {
    if (err) {
      console.error('Error al insertar datos en la tabla mortalidad: ', err);
      res.status(500).send('Error al guardar los datos de mortalidad');
      return;
    }
    res.redirect('/seccion3.2.html');
  });
});




app.post('/guardar_morbilidad', (req, res) => {
  
  const { personasEnfermas } = req.body; // Array de enfermos

  if (!Array.isArray(personasEnfermas)) {
      return res.status(400).send('Los datos enviados no son válidos');
  }

  const morbilidadQuery = `INSERT INTO morbilidad (edadEnfermo, sexoEnfermo, causaEnfermedad, tratamientoEnfermo,
  pobreza, vandalismo, violencia, faltaValores, adicciones, serviciosPublicos,
  ningunaNecesidad, otraNecesidad,  id) VALUES ?`;

  // Prepara los datos para la consulta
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
  

  connection.query(morbilidadQuery, [values], (err, results) => {
      if (err) {
          console.error('Error al insertar datos en la tabla morbilidad: ', err);
          res.status(500).send('Error al guardar los datos de morbilidad');
          return;
      }
      res.redirect('/seccion4.html');
  });
});


// Ruta para obtener el último ID
app.post('/obtener_id', (req, res) => {
  const query = 'SELECT * FROM datos_familiares ORDER BY id DESC LIMIT 1';
  connection.query(query, (error, results) => {
      if (error) {
          return res.status(500).send('Error en la consulta de la base de datos');
      }
      const id = results.length > 0 ? results[0].id : null; // Obtiene el ID del resultado
      res.json({ id }); // Devuelve el ID como JSON
  });
});

app.post('/obtener_id_pf', (req, res) => {
  const query = 'SELECT * FROM familiares ORDER BY id_familiares DESC LIMIT 1';
  connection.query(query, (error, results) => {
      if (error) {
          return res.status(500).send('Error en la consulta de la base de datos');
      }
      const id_familiares = results.length > 0 ? results[0].id_familiares : null; // Obtiene el ID del resultado
      res.json({ id_familiares }); // Devuelve el ID como JSON
  });
});




app.post('/guardar_habitos', (req, res) => {
  

  const { alimentacion  } = req.body;
  console.log('Datos recibidos:', req.body);
  if (!Array.isArray(alimentacion)) {
    return res.status(400).send('Los datos enviados no son válidos');
  }

  const alimenticiosQuery = `INSERT INTO habitos_alimenticios (frutas_verduras, cereales, leguminosas, garrafon, comidas,comer_tele, comer_reunion, comer_colaciones, comida_fuerte, id)
                          VALUES ?`;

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
  connection.query(alimenticiosQuery, [values], (err, results) => {
    if (err) {
      console.error('Error al insertar datos en la tabla habitos alimenticios: ', err);
      res.status(500).send('Error al guardar los datos de la sección habitos alimenticios');
      return;
    }
    res.redirect('/seccion5.html');
  });
});


app.post('/guardarFamiliares', (req, res) => {
  console.log('Datos recibidos:', req.body);
  const {familiares} = req.body; // Asegúrate de que el cliente envíe un array de familiares

  if (!Array.isArray(familiares)) {
    return res.status(400).send('Los datos enviados no son válidos');
}
  
      // Consulta SQL para insertar cada familiar en la base de datos
      const query = `
          INSERT INTO familiares (id_familiares, nombre, edad, sexo, parentesco, escolaridad, estadoCivil, ocupacion, cartillaVacunacion, covid1, covid2, otrasVacunas, vph, cancerMama,
          cancerProstata, diabetesMellitus, hipertension, osteoporosis, displipidemia, hipotiroidismo, agudezaVisual, agudezaAuditiva, peso, talla, imc, actividadFisica,
          deportePractica, alteSalud, temporalidad, eduSalud, fuma, alcohol, drogas, automedica, otraAdiccion, nutricion, desparasitacion, embarazada, trimestre,
          tipoEmbarazo, controlPrenatal, lactancia, motivo, metodoPlan, its, accidente, lugarAccidente, lugarViolencia, id)
          VALUES ?
      `;

      const values = familiares.map(familiar => [
          familiar.id_familiares,
          familiar.nombre,
          familiar.edad,
          familiar.sexo,
          familiar.parentesco,
          familiar.escolaridad, 
          familiar.estadoCivil, 
          familiar.ocupacion, 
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
          familiar.otraAdiccion,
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
          familiar.lugarAccidente,
          familiar.lugarViolencia,
          familiar.id
      ]);
      connection.query(query, [values], (err, results) => {
          if (err) {
              console.error('Error insertando datos:', err);
              return res.status(500).send('Error al guardar datos');
          }
          res.send('Datos guardados exitosamente');
      });
  });


  app.post('/guardarVacunas', (req, res) => {
    const { pediatrico, adulto } = req.body;
    console.log('Datos recibidos:', req.body);
    // Verificamos si hay datos válidos para pediátrico o adulto
    if ((!Array.isArray(pediatrico) || pediatrico.length === 0) && 
        (!Array.isArray(adulto) || adulto.length === 0)) {
      return res.status(400).send('No se recibieron datos válidos');
    }
  
    // Definimos una función para manejar la inserción de datos y ejecutar la respuesta después de ambas consultas
    function realizarInsercion(query, values, callback) {
      if (values.length > 0) {
        connection.query(query, [values], (err, results) => {
          if (err) {
            console.error('Error insertando datos:', err);
            return res.status(500).send('Error al guardar datos');
          }
          callback();
        });
      } else {
        callback(); // Si no hay valores, simplemente llamamos el callback
      }
    }
  
    // Inserción de datos pediátricos
    if (Array.isArray(pediatrico) && pediatrico.length > 0) {
      const queryPediatrico = `
        INSERT INTO pediatrico (bcg, hepatitisB, hexavalente1, hexavalente2, hexavalente3, hexavalente4, 
                                rotavirus1, rotavirus2, neumococo1, neumococo2, neumococo3, influenza1, 
                                influenza2, dpt, sabin, srp1, srp2, id_familiares)
        VALUES ?
      `;
      const valuesPediatrico = pediatrico.map(nino => [
        nino.bcg, nino.hepatitisB, nino.hexavalente1, nino.hexavalente2, nino.hexavalente3, nino.hexavalente4,
        nino.rotavirus1, nino.rotavirus2, nino.neumococo1, nino.neumococo2, nino.neumococo3,
        nino.influenza1, nino.influenza2, nino.dpt, nino.sabin, nino.srp1, nino.srp2, nino.id_familiares
      ]);
  
      // Ejecutamos la inserción de datos pediátricos primero y luego continuamos con los adultos
      realizarInsercion(queryPediatrico, valuesPediatrico, () => {
        
        // Inserción de datos adultos
        if (Array.isArray(adulto) && adulto.length > 0) {
          const queryAdulto = `
            INSERT INTO adulto (vphVacuna, td1, td2, td3, tdRefuerso, sararub, 
                                influAdulto, neumoAdulto, hepatitisAdulto, id_familiares)
            VALUES ?
          `;
          const valuesAdulto = adulto.map(persona => [
            persona.vphVacuna, persona.td1, persona.td2, persona.td3, persona.tdRefuerso,
            persona.sararub, persona.influAdulto, persona.neumoAdulto, persona.hepatitisAdulto, persona.id_familiares
          ]);
  
          // Ejecutamos la inserción de datos adultos después de pediátricos
          realizarInsercion(queryAdulto, valuesAdulto, () => {
            res.send('Datos guardados exitosamente');
          });
        } else {
          // Si no hay datos de adultos, respondemos directamente
          res.send('Datos pediátricos guardados exitosamente');
        }
      });
    } else if (Array.isArray(adulto) && adulto.length > 0) {
      // Si solo hay datos de adultos
      const queryAdulto = `
        INSERT INTO adulto (vphVacuna, td1, td2, td3, tdRefuerso, sararub, 
                            influAdulto, neumoAdulto, id_familiares)
        VALUES ?
      `;
      const valuesAdulto = adulto.map(persona => [
        persona.vphVacuna, persona.td1, persona.td2, persona.td3, persona.tdRefuerso,
        persona.sararub, persona.influAdulto, persona.neumoAdulto, persona.id_familiares
      ]);
  
      realizarInsercion(queryAdulto, valuesAdulto, () => {
        res.send('Datos de adultos guardados exitosamente');
      });
    }
  });


  app.get('/obtener-mortalidad', (req, res) => {
    const query = 'SELECT * FROM mortalidad';
    
    connection.query(query, (err, results) => {
      if (err) {
        console.error('Error al obtener datos de mortalidad:', err);
        res.status(500).send('Error al obtener datos de mortalidad');
        return;
      }
      res.json(results);
    });
  });


// Ruta para obtener datos de fallecidos por estado
app.get('/datos-mortalidad', (req, res) => {
  const query = `
    SELECT df.estado, COUNT(*) AS fallecidos
    FROM datos_familiares df
    JOIN mortalidad m ON df.id = m.id
    GROUP BY df.estado;
  `;

  connection.query(query, (error, results) => {
    if (error) {
      console.error('Error al obtener datos de mortalidad:', error);
      res.status(500).send('Error en la base de datos');
      return;
    }
    res.json(results); // Enviar datos en formato JSON
  });
});



app.get('/edad-promedio-por-estado', (req, res) => {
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

  connection.query(query, (err, results) => {
    if (err) {
      console.error('Error al ejecutar la consulta:', err);
      res.status(500).send('Error en el servidor');
    } else {
      res.json(results);
    }
  });
});

app.get('/promedio-comidas', (req, res) => {
  const query = `
    SELECT df.estado, AVG(ha.comidas) AS promedio_comidas
    FROM datos_familiares df
    JOIN habitos_alimenticios ha ON df.id = ha.id
    GROUP BY df.estado;
  `;

  connection.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener los datos' });
    }
    res.json(results);
  });
});
  
app.get('/imc_promedio', (req, res) => {
  const query = `
    SELECT df.estado, AVG(f.imc) AS imc_promedio
    FROM datos_familiares df
    JOIN familiares f ON df.id = f.id
    GROUP BY df.estado;
  `;

  connection.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener los datos' });
    }
    res.json(results);
  });
});


app.get('/porcentaje-vacunados', (req, res) => {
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
    END) ) as vacunados , COUNT(*) AS total FROM pediatrico;
  `;

  connection.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener los datos' });
    }
    res.json(results);
  });

 
});

app.get('/animales-vacunados', (req, res) => {
  const query = `
    SELECT (COUNT(CASE 
      WHEN animales_vacunados = 'SI'
      THEN 1 
    END) ) as vacunados , COUNT(*) AS total FROM animales_mascotas;
  `;

  connection.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener los datos' });
    }
    res.json(results);
  });

 
});

app.get('/porcentaje_adultos_vacunados', (req, res) => {
  const query = `
    SELECT (COUNT(CASE 
      WHEN f.covid1 = 'Sí' AND a.hepatitisAdulto = 'Sí' AND 
          f.covid2 = 'Sí' AND 
          a.td1 = 'Sí' AND a.td2 = 'Sí' AND 
          a.td3 = 'Sí' AND a.tdRefuerso = 'Sí' AND 
          a.influAdulto = 'Sí' AND a.vphVacuna = 'Sí' 
      THEN 1 
    END) ) as vacunados , COUNT(id_adulto) AS total 
    FROM adulto a 
    JOIN familiares f on f.id_familiares = a.id_familiares;
  `;

  connection.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener los datos' });
    }
    res.json(results);
  });

 
});


app.get('/enfermedades', (req, res) => {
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

  connection.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener los datos' });
    }
    res.json(results);
  });
});

app.get('/necesidades', (req, res) => {
  const query = `
    SELECT (COUNT(CASE 
      WHEN pobreza = 'SI'
      THEN 1 
    END) ) as pobreza , 
    (COUNT(CASE 
      WHEN vandalismo = 'SI'
      THEN 1 
    END) ) as vandalismo ,
    (COUNT(CASE 
      WHEN violencia = 'SI'
      THEN 1 
    END) ) as violencia ,
    (COUNT(CASE 
      WHEN faltaValores = 'SI'
      THEN 1 
    END) ) as faltaValores ,
    (COUNT(CASE 
      WHEN adicciones = 'SI'
      THEN 1 
    END) ) as adicciones ,
    (COUNT(CASE 
      WHEN serviciosPublicos = 'SI'
      THEN 1 
    END) ) as serviciosPublicos ,
    COUNT(*) AS total FROM morbilidad;
  `;

  connection.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener los datos' });
    }
    res.json(results);
  });

 
});

app.get('/pobreza_servicios', (req, res) => {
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

  connection.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener los datos' });
    }
    res.json(results);
  });

 
});

app.get('/pobreza_enfermedad', (req, res) => {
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

  connection.query(query, (error, results) => {
    if (error) {
      console.error('Error al obtener datos de mortalidad:', error);
      res.status(500).send('Error en la base de datos');
      return;
    }
    res.json(results); // Enviar datos en formato JSON
  });
});
// Rutas para servir la aplicación React (después de hacer npm run build)
//app.use(express.static(path.join(__dirname, 'client/build')));

// Cualquier otra ruta será gestionada por React (Single Page Application)
//app.get('*', (req, res) => {
  //res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
//});

// Sirve archivos estáticos desde la carpeta 'Back'
app.use('/menu', express.static(path.join(__dirname, 'Back')));

// Iniciar el servidor
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Servidor Express corriendo en el puerto ${PORT}`);
});

