import React, { useState } from 'react';
import { Skull, ArrowRight, ArrowLeft, Plus, Trash2 } from 'lucide-react';

export default function Seccion3_1({ onComplete, onPrev, familyId }) {
  const [numFallecidos, setNumFallecidos] = useState(0);
  const [fallecidos, setFallecidos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const causasMortalidad = [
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
    setNumFallecidos(n);

    setFallecidos(prev => {
      const current = [...prev];
      if (n > current.length) {
        for (let i = current.length; i < n; i++) {
          current.push({
            edadFallecido: '',
            sexoFallecido: '',
            causaFallecido: ''
          });
        }
      } else {
        current.length = n;
      }
      return current;
    });
  };

  const handleFieldChange = (index, field, value) => {
    setFallecidos(prev => {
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
      // Obtener o asegurar el ID de la familia
      let currentId = familyId;
      if (!currentId) {
        const idRes = await fetch('/obtener_id', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        const idData = await idRes.json();
        currentId = idData.id;
      }

      const payload = fallecidos.map(f => ({
        edadFallecido: f.edadFallecido,
        sexoFallecido: f.sexoFallecido,
        causaFallecido: f.causaFallecido,
        id: currentId
      }));

      const res = await fetch('/guardar_mortalidad', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ personasFallecidas: payload })
      });

      if (!res.ok) throw new Error('Error al guardar datos de mortalidad');
      onComplete({ personasFallecidas: payload, familyId: currentId });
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
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-800 border border-rose-200">
            <Skull className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1a3b5d]">Sección 3.1: Mortalidad en el Núcleo Familiar</h3>
            <p className="text-xs text-slate-500">Registro de decesos ocurridos en la familia y causas clínicas asociadas</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
            Número de Personas Fallecidas en la Familia *
          </label>
          <div className="flex items-center gap-3 max-w-xs">
            <input
              type="number"
              min="0"
              value={numFallecidos}
              onChange={(e) => handleNumChange(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-base font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
            <span className="text-xs text-slate-500">
              {numFallecidos === 0 ? 'Sin fallecidos reportados' : `${numFallecidos} personas`}
            </span>
          </div>
        </div>

        {/* Bloques Dinámicos por Cada Fallecido */}
        {fallecidos.map((f, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-4 relative"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <span className="text-sm font-bold text-[#1a3b5d]">
                Persona Fallecida #{idx + 1}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Edad al Fallecer (Años) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="125"
                  value={f.edadFallecido}
                  onChange={(e) => handleFieldChange(idx, 'edadFallecido', e.target.value)}
                  required
                  placeholder="Ej. 68"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Sexo *
                </label>
                <select
                  value={f.sexoFallecido}
                  onChange={(e) => handleFieldChange(idx, 'sexoFallecido', e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                >
                  <option value="">(Seleccione sexo)</option>
                  <option value="HOMBRE">HOMBRE</option>
                  <option value="MUJER">MUJER</option>
                  <option value="NA">NO APLICA (NA)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Causa Principal de Defunción *
                </label>
                <select
                  value={f.causaFallecido}
                  onChange={(e) => handleFieldChange(idx, 'causaFallecido', e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                >
                  <option value="">(Seleccione causa)</option>
                  {causasMortalidad.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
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
          <span>Regresar a Sección 2.3</span>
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
              <span>Guardar y Continuar a Sección 3.2</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
