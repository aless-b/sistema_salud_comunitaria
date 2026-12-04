const Visitas = require('../models/visitasModel');

const ESTATUS_PERMITIDOS = ['Pendiente', 'En seguimiento', 'Cerrado'];

const visitasController = {
  // Listar hogares registrados con conteo de visitas de seguimiento
  listarHogares: (req, res) => {
    Visitas.getRecentFamilies((err, hogares) => {
      if (err) {
        console.error('[visitasController:listarHogares] Error:', err);
        return res.status(500).json({ success: false, error: 'Error al consultar hogares registrados' });
      }
      res.json({ success: true, hogares: hogares || [] });
    });
  },

  // Obtener ficha del hogar y su historial de visitas de control
  obtenerPorHogar: (req, res) => {
    const idFamilia = parseInt(req.params.idFamilia, 10);
    if (!idFamilia || idFamilia <= 0) {
      return res.status(400).json({ success: false, error: 'Folio de hogar inválido' });
    }

    Visitas.getFamilyById(idFamilia, (errFam, families) => {
      if (errFam) {
        console.error('[visitasController:obtenerPorHogar] Error familia:', errFam);
        return res.status(500).json({ success: false, error: 'Error al consultar el hogar' });
      }
      if (!families || families.length === 0) {
        return res.status(404).json({ success: false, error: `No se encontró ningún hogar con el folio #${idFamilia}` });
      }

      Visitas.getByFamilyId(idFamilia, (errVis, visitas) => {
        if (errVis) {
          console.error('[visitasController:obtenerPorHogar] Error visitas:', errVis);
          return res.status(500).json({ success: false, error: 'Error al consultar visitas del hogar' });
        }
        res.json({
          success: true,
          hogar: families[0],
          visitas: visitas || []
        });
      });
    });
  },

  // Registrar nueva visita de seguimiento para un hogar
  registrarVisita: (req, res) => {
    const id_familia = parseInt(req.body.id_familia, 10);
    const numero_visita = parseInt(req.body.numero_visita, 10) || 1;
    const fecha_visita = (req.body.fecha_visita || '').trim();
    const motivo = (req.body.motivo || '').trim();
    const hallazgos = (req.body.hallazgos || '').trim();
    const acciones_realizadas = (req.body.acciones_realizadas || '').trim();
    const proxima_visita = (req.body.proxima_visita || '').trim() || null;
    const estatus = ESTATUS_PERMITIDOS.includes(req.body.estatus) ? req.body.estatus : 'En seguimiento';

    if (!id_familia || !fecha_visita || !motivo) {
      return res.status(400).json({
        success: false,
        error: 'El folio del hogar, la fecha de visita y el motivo son obligatorios.'
      });
    }

    Visitas.getFamilyById(id_familia, (errFam, families) => {
      if (errFam) {
        console.error('[visitasController:registrarVisita] Error familia:', errFam);
        return res.status(500).json({ success: false, error: 'Error al validar el folio del hogar' });
      }
      if (!families || families.length === 0) {
        return res.status(404).json({ success: false, error: `No existe un hogar registrado con el folio #${id_familia}` });
      }

      try {
        Visitas.create(
          {
            id_familia,
            id_usuario: req.user?.id || null,
            registrado_por: req.user?.nombre || req.user?.email || 'Personal de Salud',
            numero_visita,
            fecha_visita,
            motivo,
            hallazgos,
            acciones_realizadas,
            proxima_visita,
            estatus
          },
          (errCreate, result) => {
            if (errCreate) {
              console.error('[visitasController:registrarVisita] Error insert:', errCreate);
              return res.status(500).json({ success: false, error: 'Error al guardar la visita de control' });
            }
            res.status(201).json({
              success: true,
              id: result.insertId,
              message: 'Visita de seguimiento registrada correctamente'
            });
          }
        );
      } catch (cryptoErr) {
        console.error('[visitasController:registrarVisita] Error cifrado:', cryptoErr.message);
        res.status(500).json({ success: false, error: cryptoErr.message });
      }
    });
  },

  // Actualizar estatus de una visita de seguimiento
  actualizarEstatus: (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { estatus } = req.body;

    if (!id || !ESTATUS_PERMITIDOS.includes(estatus)) {
      return res.status(400).json({
        success: false,
        error: `Estatus inválido. Valores permitidos: ${ESTATUS_PERMITIDOS.join(', ')}`
      });
    }

    Visitas.updateStatus(id, estatus, (err, result) => {
      if (err) {
        console.error('[visitasController:actualizarEstatus] Error:', err);
        return res.status(500).json({ success: false, error: 'Error al actualizar estatus de la visita' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ success: false, error: 'Visita no encontrada' });
      }
      res.json({ success: true, message: `Estatus actualizado a "${estatus}"` });
    });
  }
};

module.exports = visitasController;
