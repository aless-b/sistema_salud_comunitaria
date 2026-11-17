const Mortalidad = require('../models/mortalidadModel');
const Morbilidad = require('../models/morbilidadModel');
const HabitosAlimenticios = require('../models/habitosAlimenticiosModel');
const Familiares = require('../models/familiaresModel');
const Vacunas = require('../models/vacunasModel');
const AnimalesMascotas = require('../models/animalesMascotasModel');
const ServiciosBasicos = require('../models/serviciosBasicosModel');

const consultasController = {
  // Lista de mortalidad
  obtenerMortalidad: (req, res) => {
    Mortalidad.getAll((err, results) => {
      if (err) {
        console.error('Error al obtener datos de mortalidad:', err);
        return res.status(500).json({ error: 'Error al obtener datos de mortalidad' });
      }
      res.json(results);
    });
  },

  // Cantidad de fallecidos por estado
  datosMortalidad: (req, res) => {
    Mortalidad.getByEstado((err, results) => {
      if (err) {
        console.error('Error al obtener datos de mortalidad por estado:', err);
        return res.status(500).json({ error: 'Error en la base de datos' });
      }
      res.json(results);
    });
  },

  // Edad promedio por estado
  edadPromedioPorEstado: (req, res) => {
    Mortalidad.getEdadPromedioPorEstado((err, results) => {
      if (err) {
        console.error('Error al ejecutar consulta de edad promedio:', err);
        return res.status(500).json({ error: 'Error en el servidor' });
      }
      res.json(results);
    });
  },

  // Promedio de comidas por estado
  promedioComidas: (req, res) => {
    HabitosAlimenticios.getPromedioComidas((err, results) => {
      if (err) {
        console.error('Error al obtener promedio de comidas:', err);
        return res.status(500).json({ error: 'Error al obtener los datos' });
      }
      res.json(results);
    });
  },

  // Promedio de IMC por estado
  imcPromedio: (req, res) => {
    Familiares.getImcPromedio((err, results) => {
      if (err) {
        console.error('Error al obtener IMC promedio:', err);
        return res.status(500).json({ error: 'Error al obtener los datos' });
      }
      res.json(results);
    });
  },

  // Porcentaje de niños vacunados (pediatría)
  porcentajeVacunados: (req, res) => {
    Vacunas.getPorcentajePediatrico((err, results) => {
      if (err) {
        console.error('Error al obtener porcentaje vacunados pediátrico:', err);
        return res.status(500).json({ error: 'Error al obtener los datos' });
      }
      res.json(results);
    });
  },

  // Porcentaje de animales vacunados
  animalesVacunados: (req, res) => {
    AnimalesMascotas.getAnimalesVacunados((err, results) => {
      if (err) {
        console.error('Error al obtener animales vacunados:', err);
        return res.status(500).json({ error: 'Error al obtener los datos' });
      }
      res.json(results);
    });
  },

  // Porcentaje de adultos vacunados
  porcentajeAdultosVacunados: (req, res) => {
    Vacunas.getPorcentajeAdultos((err, results) => {
      if (err) {
        console.error('Error al obtener porcentaje adultos vacunados:', err);
        return res.status(500).json({ error: 'Error al obtener los datos' });
      }
      res.json(results);
    });
  },

  // Principales enfermedades por grupo edad/sexo
  enfermedades: (req, res) => {
    Familiares.getEnfermedades((err, results) => {
      if (err) {
        console.error('Error al obtener enfermedades:', err);
        return res.status(500).json({ error: 'Error al obtener los datos' });
      }
      res.json(results);
    });
  },

  // Necesidades comunitarias
  necesidades: (req, res) => {
    Morbilidad.getNecesidades((err, results) => {
      if (err) {
        console.error('Error al obtener necesidades comunitarias:', err);
        return res.status(500).json({ error: 'Error al obtener los datos' });
      }
      res.json(results);
    });
  },

  // Pobreza y servicios básicos
  pobrezaServicios: (req, res) => {
    ServiciosBasicos.getPobrezaServicios((err, results) => {
      if (err) {
        console.error('Error al obtener pobreza y servicios:', err);
        return res.status(500).json({ error: 'Error al obtener los datos' });
      }
      res.json(results);
    });
  },

  // Pobreza y causas de enfermedad
  pobrezaEnfermedad: (req, res) => {
    Morbilidad.getPobrezaEnfermedad((err, results) => {
      if (err) {
        console.error('Error al obtener pobreza y enfermedad:', err);
        return res.status(500).json({ error: 'Error en la base de datos' });
      }
      res.json(results);
    });
  }
};

module.exports = consultasController;
