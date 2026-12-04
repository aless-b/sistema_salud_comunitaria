import React, { useEffect, useState } from 'react';
import {
  ClipboardList,
  Search,
  Home,
  Calendar,
  PlusCircle,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Clock,
  UserCheck,
  MapPin,
  Lock
} from 'lucide-react';
import ExportButtons from '../components/ExportButtons';
import { exportToExcel, exportToPDF } from '../utils/exportUtils';

const MOTIVOS_SUGERIDOS = [
  'Seguimiento nutricional y somatometría',
  'Control de enfermedades crónicas (diabetes/hipertensión)',
  'Seguimiento de esquema de vacunación',
  'Verificación de saneamiento básico y vivienda',
  'Canalización a centro de salud',
  'Otro motivo de control'
];

export default function ControlVisitas({ onBack }) {
  const [hogares, setHogares] = useState([]);
  const [loadingHogares, setLoadingHogares] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [folioDirecto, setFolioDirecto] = useState('');

  const [selectedHogar, setSelectedHogar] = useState(null);
  const [visitas, setVisitas] = useState([]);
  const [loadingVisitas, setLoadingVisitas] = useState(false);

  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);
  const [formData, setFormData] = useState({
    numero_visita: 1,
    fecha_visita: todayStr,
    motivo: MOTIVOS_SUGERIDOS[0],
    hallazgos: '',
    acciones_realizadas: '',
    proxima_visita: '',
    estatus: 'En seguimiento'
  });

  const fetchHogares = async () => {
    setLoadingHogares(true);
    setError(null);
    try {
      const res = await fetch('/visitas/hogares');
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error al consultar hogares');
      setHogares(data.hogares || []);
    } catch (err) {
      setError(err.message || 'No se pudo cargar la lista de hogares');
    } finally {
      setLoadingHogares(false);
    }
  };

  const loadHogarVisitas = async (idFamilia) => {
    setLoadingVisitas(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/visitas/hogar/${idFamilia}`);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'No se encontró el hogar');

      setSelectedHogar(data.hogar);
      const list = data.visitas || [];
      setVisitas(list);
      setFormData((prev) => ({
        ...prev,
        numero_visita: list.length + 1,
        fecha_visita: todayStr,
        hallazgos: '',
        acciones_realizadas: '',
        proxima_visita: '',
        estatus: 'En seguimiento'
      }));
    } catch (err) {
      setError(err.message || 'Error al consultar visitas del hogar');
    } finally {
      setLoadingVisitas(false);
    }
  };

  useEffect(() => {
    fetchHogares();
  }, []);

  const handleFolioLookup = (e) => {
    e.preventDefault();
    const id = parseInt(folioDirecto, 10);
    if (!id || id <= 0) {
      setError('Ingresa un número de folio válido.');
      return;
    }
    loadHogarVisitas(id);
  };

  const handleSubmitVisita = async (e) => {
    e.preventDefault();
    if (!selectedHogar) return;
    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/visitas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_familia: selectedHogar.id,
          ...formData
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error al guardar visita');

      setSuccessMsg(`Visita #${formData.numero_visita} registrada correctamente para el folio #${selectedHogar.id}.`);
      await loadHogarVisitas(selectedHogar.id);
      fetchHogares();
    } catch (err) {
      setError(err.message || 'Error al registrar visita');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (visitaId, nuevoEstatus) => {
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/visitas/${visitaId}/estatus`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estatus: nuevoEstatus })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'No se pudo actualizar el estatus');

      setVisitas((prev) => prev.map((v) => (v.id === visitaId ? { ...v, estatus: nuevoEstatus } : v)));
      setSuccessMsg(`Estatus actualizado a "${nuevoEstatus}".`);
    } catch (err) {
      setError(err.message || 'Error al actualizar estatus');
    }
  };

  const filteredHogares = hogares.filter((h) => {
    const q = searchTerm.toLowerCase();
    return (
      String(h.id || '').includes(q) ||
      (h.responsable || '').toLowerCase().includes(q) ||
      (h.municipio || '').toLowerCase().includes(q) ||
      (h.estado || '').toLowerCase().includes(q)
    );
  });

  const getStatusBadge = (estatus) => {
    if (estatus === 'Cerrado') {
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
    if (estatus === 'Pendiente') {
      return 'bg-amber-100 text-amber-800 border-amber-200';
    }
    return 'bg-sky-100 text-sky-800 border-sky-200';
  };

  const handleExportExcel = () => {
    if (!selectedHogar) return;
    exportToExcel({
      filename: `Bitacora_Visitas_Folio_${selectedHogar.id}_${todayStr}`,
      sheets: [
        {
          sheetName: `Visitas Folio ${selectedHogar.id}`,
          data: visitas.map((v) => ({
            'Folio Hogar': selectedHogar.id,
            'Visita #': v.numero_visita,
            'Fecha de Visita': v.fecha_visita ? String(v.fecha_visita).slice(0, 10) : '',
            'Motivo': v.motivo,
            'Hallazgos': v.hallazgos || '',
            'Acciones Realizadas': v.acciones_realizadas || '',
            'Próxima Visita': v.proxima_visita ? String(v.proxima_visita).slice(0, 10) : 'No programada',
            'Estatus': v.estatus,
            'Registrado Por': v.registrado_por || ''
          }))
        }
      ]
    });
  };

  const handleExportPDF = () => {
    if (!selectedHogar) return;
    exportToPDF({
      filename: `Bitacora_Visitas_Folio_${selectedHogar.id}_${todayStr}`,
      title: `Bitácora de Control y Seguimiento — Hogar #${selectedHogar.id}`,
      subtitle: `Responsable: ${selectedHogar.responsable || 'N/D'} • ${selectedHogar.municipio || ''}, ${selectedHogar.estado || ''}`,
      summaryCards: [
        { label: 'Folio del Hogar', value: `#${selectedHogar.id}`, note: `${selectedHogar.integrantes || 0} integrantes` },
        { label: 'Visitas Registradas', value: visitas.length, note: 'Historial de control' },
        { label: 'Último Estatus', value: visitas[0]?.estatus || 'Sin visitas', note: 'Seguimiento actual' }
      ],
      tables: [
        {
          title: 'Registro Cronológico de Visitas Domiciliarias',
          headers: ['#', 'Fecha', 'Motivo', 'Hallazgos y Acciones', 'Próx. Visita', 'Estatus'],
          rows: visitas.map((v) => [
            v.numero_visita,
            v.fecha_visita ? String(v.fecha_visita).slice(0, 10) : '—',
            v.motivo,
            `${v.hallazgos || 'Sin hallazgos'} | Acciones: ${v.acciones_realizadas || 'Ninguna'}`,
            v.proxima_visita ? String(v.proxima_visita).slice(0, 10) : '—',
            v.estatus
          ])
        }
      ]
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-sky-200 gap-3">
        <div className="flex items-center space-x-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-white hover:bg-sky-50 text-[#1a3b5d] border border-sky-200 shadow-sm transition"
              title="Volver"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h2 className="text-2xl font-bold text-[#1a3b5d] flex items-center gap-2">
              <ClipboardList className="w-7 h-7 text-[#74a1a8]" />
              Formularios de Control: Visitas y Seguimiento
            </h2>
            <p className="text-sm text-slate-500">
              Captura estructurada de visitas subsecuentes, hallazgos clínicos y programación de seguimiento por hogar
            </p>
          </div>
        </div>

        <button
          onClick={fetchHogares}
          disabled={loadingHogares}
          className="flex items-center gap-2 px-4 py-2 bg-white text-[#1a3b5d] border border-sky-200 rounded-xl hover:bg-sky-50 text-sm font-semibold shadow-sm transition disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loadingHogares ? 'animate-spin' : ''}`} />
          Actualizar Hogares
        </button>
      </div>

      {/* Feedback */}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs sm:text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs sm:text-sm font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Izquierda: Selector de Hogares */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-sky-100 p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-[#1a3b5d] flex items-center gap-2">
              <Home className="w-4 h-4 text-[#74a1a8]" />
              Seleccionar Hogar Censado
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Busca por nombre/municipio o ingresa el folio directo</p>
          </div>

          <form onSubmit={handleFolioLookup} className="flex gap-2">
            <input
              type="number"
              min="1"
              placeholder="Folio # (ej. 12)"
              value={folioDirecto}
              onChange={(e) => setFolioDirecto(e.target.value)}
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[#1a3b5d] hover:bg-[#11263d] text-white text-xs font-bold transition"
            >
              Abrir Folio
            </button>
          </form>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filtrar hogares recientes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-sky-200 bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div className="max-h-[440px] overflow-y-auto space-y-2 pr-1">
            {loadingHogares ? (
              <div className="py-8 text-center text-xs text-slate-500">Cargando hogares...</div>
            ) : filteredHogares.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">No hay hogares registrados coincidentes.</div>
            ) : (
              filteredHogares.map((h) => {
                const isSelected = selectedHogar?.id === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => loadHogarVisitas(h.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition ${
                      isSelected
                        ? 'bg-sky-50 border-[#085a8d] shadow-sm'
                        : 'bg-white border-slate-100 hover:border-sky-200 hover:bg-sky-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-[#085a8d]">Folio #{h.id}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {h.total_visitas || 0} visita(s)
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#1a3b5d] truncate mt-1">
                      {h.responsable || 'Sin responsable'}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {h.municipio || '—'}, {h.estado || '—'} • {h.integrantes || 0} int.
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Columna Derecha: Ficha del Hogar, Nueva Visita e Historial */}
        <div className="lg:col-span-8 space-y-6">
          {!selectedHogar ? (
            <div className="bg-white rounded-3xl border border-sky-100 p-12 text-center shadow-sm space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-sky-50 text-[#085a8d] flex items-center justify-center mx-auto border border-sky-200">
                <ClipboardList className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#1a3b5d]">Selecciona un Hogar para Iniciar</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Elige un folio del panel izquierdo para consultar su bitácora de seguimiento y registrar una nueva visita domiciliaria.
              </p>
            </div>
          ) : (
            <>
              {/* Ficha Resumen del Hogar */}
              <div className="bg-white rounded-3xl border border-sky-100 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#1a3b5d] text-[#f0c483]">
                      Folio #{selectedHogar.id}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <Lock className="w-3 h-3" /> Hallazgos cifrados AES-256-GCM
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[#1a3b5d] flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-[#74a1a8]" />
                    {selectedHogar.responsable || 'Responsable no especificado'}
                  </h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#74a1a8]" />
                    {selectedHogar.calle ? `${selectedHogar.calle} #${selectedHogar.exterior || 'S/N'}, ` : ''}
                    {selectedHogar.municipio}, {selectedHogar.estado} • {selectedHogar.integrantes || 0} integrantes
                  </p>
                </div>

                <ExportButtons
                  onExportExcel={handleExportExcel}
                  onExportPDF={handleExportPDF}
                  disabled={visitas.length === 0}
                  size="sm"
                />
              </div>

              {/* Formulario de Nueva Visita */}
              <form onSubmit={handleSubmitVisita} className="bg-white rounded-3xl border border-sky-100 p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-sky-100">
                  <PlusCircle className="w-5 h-5 text-[#74a1a8]" />
                  <h4 className="text-base font-bold text-[#1a3b5d]">Registrar Visita de Control y Seguimiento</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1">Número de Visita *</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={formData.numero_visita}
                      onChange={(e) => setFormData({ ...formData, numero_visita: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-sky-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1">Fecha de Visita *</label>
                    <input
                      type="date"
                      required
                      value={formData.fecha_visita}
                      onChange={(e) => setFormData({ ...formData, fecha_visita: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-sky-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1">Estatus *</label>
                    <select
                      value={formData.estatus}
                      onChange={(e) => setFormData({ ...formData, estatus: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-sky-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                    >
                      <option value="Pendiente">Pendiente</option>
                      <option value="En seguimiento">En seguimiento</option>
                      <option value="Cerrado">Cerrado</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1">Motivo de la Visita *</label>
                    <select
                      value={formData.motivo}
                      onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-sky-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                    >
                      {MOTIVOS_SUGERIDOS.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1">Próxima Visita Programada</label>
                    <input
                      type="date"
                      value={formData.proxima_visita}
                      onChange={(e) => setFormData({ ...formData, proxima_visita: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-sky-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1">
                      Hallazgos Clínicos / Comunitarios
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Signos observados, apego a tratamiento, esquema de vacunas..."
                      value={formData.hallazgos}
                      onChange={(e) => setFormData({ ...formData, hallazgos: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-sky-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1">
                      Acciones Realizadas / Orientación
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Orientación higiénico-dietética, referencia médica, aplicación de biológicos..."
                      value={formData.acciones_realizadas}
                      onChange={(e) => setFormData({ ...formData, acciones_realizadas: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-sky-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#74a1a8] hover:bg-[#f0c483] hover:text-[#1a3b5d] text-white font-bold text-sm shadow-sm transition disabled:opacity-50"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>{submitting ? 'Guardando...' : 'Guardar Visita de Control'}</span>
                  </button>
                </div>
              </form>

              {/* Historial de Visitas */}
              <div className="bg-white rounded-3xl border border-sky-100 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-sky-100">
                  <h4 className="text-base font-bold text-[#1a3b5d] flex items-center gap-2">
                    <Clock className="w-5 h-5 text-[#74a1a8]" />
                    Historial de Seguimiento ({visitas.length})
                  </h4>
                </div>

                {loadingVisitas ? (
                  <div className="py-8 text-center text-xs text-slate-500">Cargando bitácora...</div>
                ) : visitas.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    Este hogar aún no tiene visitas de seguimiento registradas.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visitas.map((v) => (
                      <div key={v.id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-[#1a3b5d] text-white">
                              Visita #{v.numero_visita}
                            </span>
                            <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-[#74a1a8]" />
                              {v.fecha_visita ? String(v.fecha_visita).slice(0, 10) : '—'}
                            </span>
                            <span className="text-xs font-bold text-[#085a8d]">{v.motivo}</span>
                          </div>

                          <select
                            value={v.estatus}
                            onChange={(e) => handleStatusChange(v.id, e.target.value)}
                            className={`px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer focus:outline-none ${getStatusBadge(v.estatus)}`}
                          >
                            <option value="Pendiente">Pendiente</option>
                            <option value="En seguimiento">En seguimiento</option>
                            <option value="Cerrado">Cerrado</option>
                          </select>
                        </div>

                        {(v.hallazgos || v.acciones_realizadas) && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 pt-1">
                            <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                              <span className="font-bold text-[#1a3b5d] block mb-0.5">Hallazgos:</span>
                              {v.hallazgos || 'Sin observaciones registradas'}
                            </div>
                            <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                              <span className="font-bold text-[#1a3b5d] block mb-0.5">Acciones:</span>
                              {v.acciones_realizadas || 'Sin acciones registradas'}
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 pt-1">
                          <span>Registrado por: <strong>{v.registrado_por || 'Personal'}</strong></span>
                          {v.proxima_visita && (
                            <span className="font-semibold text-[#085a8d]">
                              Próxima visita: {String(v.proxima_visita).slice(0, 10)}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
