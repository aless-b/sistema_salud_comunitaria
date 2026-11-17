import React, { useState } from 'react';
import { Activity, ArrowRight, ArrowLeft } from 'lucide-react';

export default function Seccion3_2({ onComplete, onPrev, familyId }) {
  const [numEnfermos, setNumEnfermos] = useState(0);
  const [enfermos, setEnfermos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const causasEnfermedad = [
    'ENFERMEDADES CRONICAS DEGENERATIVAS',
    'CARDIACAS',
    'RESPIRATORIAS',
    'OBSTETRICAS',
    'CANCER',
    'COMPLICACIONES QUIRURGICAS',
    'ACCIDENTES',
    'ADICCIONES',
    'TRANSTORNOS EMOCIONALES',
    'RIÑAS',
    'OTROS',
    'MAS DE UNO',
    'DESCONOCE',
    'NA'
  ];

  const handleNumChange = (val) => {
    const n = Math.max(0, parseInt(val) || 0);
    setNumEnfermos(n);

    setEnfermos(prev => {
      const current = [...prev];
      if (n > current.length) {
        for (let i = current.length; i < n; i++) {
          current.push({
            edadEnfermo: '',
            sexoEnfermo: '',
            causaEnfermedad: '',
            tratamientoEnfermo: '',
            pobreza: 'NO',
            vandalismo: 'NO',
            violencia: 'NO',
            faltaValores: 'NO',
            adicciones: 'NO',
            serviciosPublicos: 'NO',
            ningunaNecesidad: 'NO',
            otraNecesidad: 'NINGUNA'
          });
        }
      } else {
        current.length = n;
      }
      return current;
    });
  };

  const handleFieldChange = (index, field, value) => {
    setEnfermos(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      let currentId = familyId;
      if (!currentId) {
        const idRes = await fetch('/obtener_id', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        const idData = await idRes.json();
        currentId = idData.id;
      }

      const payload = enfermos.map(enfermo => ({
        ...enfermo,
        id: currentId
      }));

      const res = await fetch('/guardar_morbilidad', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ personasEnfermas: payload })
      });

      if (!res.ok) throw new Error('Error al guardar datos de morbilidad');
      onComplete({ personasEnfermas: payload, familyId: currentId });
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error al guardar los datos');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center space-x-3 pb-3 border-b border-sky-100">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-800 border border-purple-200">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1a3b5d]">Sección 3.2: Morbilidad y Necesidades Comunitarias</h3>
            <p className="text-xs text-slate-500">
              Población con enfermedades crónicas o agudas y percepción de problemáticas sociales en su entorno
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
            Número de Personas Enfermas en la Familia *
          </label>
          <div className="flex items-center gap-3 max-w-xs">
            <input
              type="number"
              min="0"
              value={numEnfermos}
              onChange={(e) => handleNumChange(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-base font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
            <span className="text-xs text-slate-500">
              {numEnfermos === 0 ? 'Sin enfermos activos' : `${numEnfermos} personas`}
            </span>
          </div>
        </div>

        {/* Bloques Dinámicos por Cada Enfermo */}
        {enfermos.map((item, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-5"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <span className="text-sm font-bold text-[#1a3b5d]">
                Persona Enferma #{idx + 1}
              </span>
            </div>

            {/* Datos Clínicos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Edad *
                </label>
                <input
                  type="number"
                  min="0"
                  max="125"
                  value={item.edadEnfermo}
                  onChange={(e) => handleFieldChange(idx, 'edadEnfermo', e.target.value)}
                  required
                  placeholder="Ej. 45"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Sexo *
                </label>
                <select
                  value={item.sexoEnfermo}
                  onChange={(e) => handleFieldChange(idx, 'sexoEnfermo', e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                >
                  <option value="">(Seleccione sexo)</option>
                  <option value="HOMBRE">HOMBRE</option>
                  <option value="MUJER">MUJER</option>
                  <option value="NA">NA</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Causa de Enfermedad *
                </label>
                <select
                  value={item.causaEnfermedad}
                  onChange={(e) => handleFieldChange(idx, 'causaEnfermedad', e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                >
                  <option value="">(Seleccione causa)</option>
                  {causasEnfermedad.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  ¿Bajo Tratamiento Médico? *
                </label>
                <select
                  value={item.tratamientoEnfermo}
                  onChange={(e) => handleFieldChange(idx, 'tratamientoEnfermo', e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                >
                  <option value="">(Seleccione uno)</option>
                  <option value="SI">SI</option>
                  <option value="NO">NO</option>
                  <option value="NA">NA</option>
                </select>
              </div>
            </div>

            {/* Necesidades Comunitarias Sentidas */}
            <div className="pt-2">
              <span className="block text-xs font-bold uppercase text-slate-500 mb-2">
                Necesidades y Problemáticas Sentidas en la Comunidad
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { key: 'pobreza', label: 'Pobreza' },
                  { key: 'vandalismo', label: 'Vandalismo' },
                  { key: 'violencia', label: 'Violencia' },
                  { key: 'faltaValores', label: 'Falta de Valores' },
                  { key: 'adicciones', label: 'Adicciones' },
                  { key: 'serviciosPublicos', label: 'Falta Serv. Públicos' },
                  { key: 'ningunaNecesidad', label: 'Ninguna Necesidad' },
                ].map(need => (
                  <div key={need.key}>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      {need.label}
                    </label>
                    <select
                      value={item[need.key]}
                      onChange={(e) => handleFieldChange(idx, need.key, e.target.value)}
                      required
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                    >
                      <option value="NO">NO</option>
                      <option value="SI">SI</option>
                    </select>
                  </div>
                ))}

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Otra Necesidad
                  </label>
                  <input
                    type="text"
                    value={item.otraNecesidad}
                    onChange={(e) => handleFieldChange(idx, 'otraNecesidad', e.target.value)}
                    required
                    placeholder="Especifique..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="flex justify-between items-center pt-2">
        <button
          type="button"
          onClick={onPrev}
          className="flex items-center gap-2 px-6 py-3 border border-sky-200 bg-white hover:bg-sky-50 text-slate-700 font-bold rounded-2xl shadow-sm transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Regresar a Sección 3.1</span>
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 px-8 py-3.5 bg-[#74a1a8] hover:bg-[#f0c483] hover:text-[#1a3b5d] text-white font-bold rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 text-base"
        >
          {submitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Guardando Datos...</span>
            </>
          ) : (
            <>
              <span>Guardar y Continuar a Sección 4</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
