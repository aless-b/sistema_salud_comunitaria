const DatosFamiliares = require('../models/datosFamiliaresModel');
const Hogar = require('../models/hogarModel');
const ServiciosBasicos = require('../models/serviciosBasicosModel');
const AnimalesMascotas = require('../models/animalesMascotasModel');
const Mortalidad = require('../models/mortalidadModel');
const Morbilidad = require('../models/morbilidadModel');
const HabitosAlimenticios = require('../models/habitosAlimenticiosModel');
const Familiares = require('../models/familiaresModel');
const Vacunas = require('../models/vacunasModel');

const censoController = {
  // Sección 1: Datos familiares
  submitForm: (req, res) => {
    console.log('[Controller:submitForm] Datos recibidos:', req.body);
    DatosFamiliares.create(req.body, (error, results) => {
      if (error) {
        console.error('Error al insertar datos familiares:', error);
        return res.status(500).json({ error: 'Error en la base de datos al guardar datos familiares' });
      }

      if (req.is('json') || req.headers.accept?.includes('application/json')) {
        return res.json({ success: true, message: 'Datos familiares guardados con éxito', insertId: results.insertId });
      }
      res.redirect('/seccion2.html');
    });
  },

  // Sección 2: Hogar
  guardarHogar: (req, res) => {
    console.log('[Controller:guardarHogar] Datos recibidos:', req.body);
    Hogar.create(req.body, (err, results) => {
      if (err) {
        console.error('Error al insertar datos en la tabla hogar:', err);
        return res.status(500).json({ error: 'Error al guardar los datos de la sección hogar' });
      }

      if (req.is('json') || req.headers.accept?.includes('application/json')) {
        return res.json({ success: true, message: 'Datos de hogar guardados con éxito' });
      }
      res.redirect('/seccion2.2.html');
    });
  },

  // Sección 2.2: Servicios Básicos
  guardarServicios: (req, res) => {
    console.log('[Controller:guardarServicios] Datos recibidos:', req.body);
    ServiciosBasicos.create(req.body, (err, results) => {
      if (err) {
        console.error('Error al insertar datos en la tabla servicios_basicos:', err);
        return res.status(500).json({ error: 'Error al guardar los datos de la sección servicios básicos' });
      }

      if (req.is('json') || req.headers.accept?.includes('application/json')) {
        return res.json({ success: true, message: 'Datos de servicios guardados con éxito' });
      }
      res.redirect('/seccion2.3.html');
    });
  },

  // Sección 2.3: Animales y Mascotas
  guardarAnimales: (req, res) => {
    console.log('[Controller:guardarAnimales] Datos recibidos:', req.body);
    AnimalesMascotas.create(req.body, (err, results) => {
      if (err) {
        console.error('Error al insertar datos en la tabla animales_mascotas:', err);
        return res.status(500).json({ error: 'Error al guardar los datos de la sección animales y mascotas' });
      }

      if (req.is('json') || req.headers.accept?.includes('application/json')) {
        return res.json({ success: true, message: 'Datos de animales y mascotas guardados con éxito' });
      }
      res.redirect('/seccion3.1.html');
    });
  },

  // Obtener último ID de datos_familiares
  obtenerId: (req, res) => {
    DatosFamiliares.getLatestId((error, results) => {
      if (error) {
        console.error('Error en consulta de ID:', error);
        return res.status(500).json({ error: 'Error en la consulta de la base de datos' });
      }
      const id = results.length > 0 ? results[0].id : null;
      res.json({ id });
    });
  },

  // Obtener último ID de familiares
  obtenerIdPf: (req, res) => {
    Familiares.getLatestIdPf((error, results) => {
      if (error) {
        console.error('Error en consulta de ID PF:', error);
        return res.status(500).json({ error: 'Error en la consulta de la base de datos' });
      }
      const id_familiares = results.length > 0 ? results[0].id_familiares : 0;
      res.json({ id_familiares });
    });
  },

  // Sección 3.1: Mortalidad
  guardarMortalidad: (req, res) => {
    const { personasFallecidas } = req.body;
    if (!Array.isArray(personasFallecidas)) {
      return res.status(400).json({ error: 'Los datos enviados no son válidos' });
    }

    if (personasFallecidas.length === 0) {
      if (req.is('json') || req.headers.accept?.includes('application/json')) {
        return res.json({ success: true, message: 'Sin registros de mortalidad para guardar' });
      }
      return res.redirect('/seccion3.2.html');
    }

    Mortalidad.createBatch(personasFallecidas, (err, results) => {
      if (err) {
        console.error('Error al insertar datos en la tabla mortalidad:', err);
        return res.status(500).json({ error: 'Error al guardar los datos de mortalidad' });
      }

      if (req.is('json') || req.headers.accept?.includes('application/json')) {
        return res.json({ success: true, message: 'Datos de mortalidad guardados exitosamente' });
      }
      res.redirect('/seccion3.2.html');
    });
  },

  // Sección 3.2: Morbilidad
  guardarMorbilidad: (req, res) => {
    const { personasEnfermas } = req.body;
    if (!Array.isArray(personasEnfermas)) {
      return res.status(400).json({ error: 'Los datos enviados no son válidos' });
    }

    if (personasEnfermas.length === 0) {
      if (req.is('json') || req.headers.accept?.includes('application/json')) {
        return res.json({ success: true, message: 'Sin registros de morbilidad para guardar' });
      }
      return res.redirect('/seccion4.html');
    }

    Morbilidad.createBatch(personasEnfermas, (err, results) => {
      if (err) {
        console.error('Error al insertar datos en la tabla morbilidad:', err);
        return res.status(500).json({ error: 'Error al guardar los datos de morbilidad' });
      }

      if (req.is('json') || req.headers.accept?.includes('application/json')) {
        return res.json({ success: true, message: 'Datos de morbilidad guardados exitosamente' });
      }
      res.redirect('/seccion4.html');
    });
  },

  // Sección 4: Hábitos Alimenticios
  guardarHabitos: (req, res) => {
    const { alimentacion } = req.body;
    console.log('[Controller:guardarHabitos] Datos recibidos:', req.body);

    if (!Array.isArray(alimentacion)) {
      return res.status(400).json({ error: 'Los datos enviados no son válidos' });
    }

    HabitosAlimenticios.createBatch(alimentacion, (err, results) => {
      if (err) {
        console.error('Error al insertar datos en la tabla habitos alimenticios:', err);
        return res.status(500).json({ error: 'Error al guardar los datos de hábitos alimenticios' });
      }

      if (req.is('json') || req.headers.accept?.includes('application/json')) {
        return res.json({ success: true, message: 'Hábitos alimenticios guardados exitosamente' });
      }
      res.redirect('/seccion5.html');
    });
  },

  // Sección 5: Guardar Familiares
  guardarFamiliares: (req, res) => {
    console.log('[Controller:guardarFamiliares] Datos recibidos:', req.body);
    const { familiares } = req.body;

    if (!Array.isArray(familiares)) {
      return res.status(400).json({ error: 'Los datos enviados no son válidos' });
    }

    if (familiares.length === 0) {
      return res.json({ success: true, message: 'Sin familiares por guardar' });
    }

    Familiares.createBatch(familiares, (err, results) => {
      if (err) {
        console.error('Error insertando familiares:', err);
        return res.status(500).json({ error: 'Error al guardar datos de familiares' });
      }
      res.send('Datos guardados exitosamente');
    });
  },

  // Sección 5: Guardar Vacunas (Pediátrico y Adulto)
  guardarVacunas: (req, res) => {
    const { pediatrico, adulto } = req.body;
    console.log('[Controller:guardarVacunas] Datos recibidos:', req.body);

    const hasPediatrico = Array.isArray(pediatrico) && pediatrico.length > 0;
    const hasAdulto = Array.isArray(adulto) && adulto.length > 0;

    if (!hasPediatrico && !hasAdulto) {
      return res.status(400).json({ error: 'No se recibieron datos válidos de vacunación' });
    }

    if (hasPediatrico) {
      Vacunas.createPediatricoBatch(pediatrico, (err) => {
        if (err) {
          console.error('Error insertando vacunas pediátricas:', err);
          return res.status(500).json({ error: 'Error al guardar datos pediátricos' });
        }

        if (hasAdulto) {
          Vacunas.createAdultoBatch(adulto, (errAdulto) => {
            if (errAdulto) {
              console.error('Error insertando vacunas adultos:', errAdulto);
              return res.status(500).json({ error: 'Error al guardar datos de adultos' });
            }
            res.send('Datos guardados exitosamente');
          });
        } else {
          res.send('Datos pediátricos guardados exitosamente');
        }
      });
    } else if (hasAdulto) {
      Vacunas.createAdultoBatch(adulto, (err) => {
        if (err) {
          console.error('Error insertando vacunas adultos:', err);
          return res.status(500).json({ error: 'Error al guardar datos de adultos' });
        }
        res.send('Datos de adultos guardados exitosamente');
      });
    }
  }
};

module.exports = censoController;
