import React, { useState } from 'react';
import { Home, ArrowRight, ArrowLeft } from 'lucide-react';

export default function Seccion2({ onComplete, onPrev, initialData = {} }) {
  const [formData, setFormData] = useState({
    dormitorios: initialData.dormitorios || '',
    habitaciones: initialData.habitaciones || '',
    ventanas: initialData.ventanas || '',
    cocina_separada: initialData.cocina_separada || '',
    piso: initialData.piso || '',
    pared: initialData.pared || '',
    techo: initialData.techo || '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/guardar_hogar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!res.ok) throw new Error('Error al guardar datos de la vivienda');
      onComplete(formData);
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
          <div className="p-2.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200">
            <Home className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1a3b5d]">Sección 2: Saneamiento Básico - Hogar</h3>
            <p className="text-xs text-slate-500">Características físicas y materiales constructivos de la vivienda</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Número de Dormitorios *
            </label>
            <input
              type="number"
              min="0"
              name="dormitorios"
              placeholder="Ej. 2"
              value={formData.dormitorios}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Número de Habitaciones *
            </label>
            <input
              type="number"
              min="1"
              name="habitaciones"
              placeholder="Ej. 4"
              value={formData.habitaciones}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Número de Ventanas *
            </label>
            <input
              type="number"
              min="0"
              name="ventanas"
              placeholder="Ej. 5"
              value={formData.ventanas}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              ¿Cocina Separada? *
            </label>
            <select
              name="cocina_separada"
              value={formData.cocina_separada}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione uno)</option>
              <option value="SI">SI</option>
              <option value="NO">NO</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Tipo de Piso *
            </label>
            <select
              name="piso"
              value={formData.piso}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione uno)</option>
              <option value="VITRO PISO">VITRO PISO</option>
              <option value="MOSAICO">MOSAICO</option>
              <option value="FIRME">FIRME</option>
              <option value="LADRILLO">LADRILLO</option>
              <option value="TIERRA">TIERRA</option>
              <option value="OTRO">OTRO</option>
              <option value="MAS DE UNO">MÁS DE UNO</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Tipo de Pared *
            </label>
            <select
              name="pared"
              value={formData.pared}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione uno)</option>
              <option value="BLOC">BLOC</option>
              <option value="LADRILLO">LADRILLO</option>
              <option value="ADOBE">ADOBE</option>
              <option value="MADERA">MADERA</option>
              <option value="CARTON">CARTÓN</option>
              <option value="OTRO">OTRO</option>
              <option value="MAS DE UNO">MÁS DE UNO</option>
            </select>
          </div>

          <div className="sm:col-span-2 md:col-span-3">
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Tipo de Techo *
            </label>
            <select
              name="techo"
              value={formData.techo}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione uno)</option>
              <option value="CONCRETO">CONCRETO</option>
              <option value="TEJA">TEJA</option>
              <option value="LADRILLO">LADRILLO</option>
              <option value="ASBESTO">ASBESTO</option>
              <option value="CARTON">CARTÓN</option>
              <option value="OTRO">OTRO</option>
              <option value="MAS DE UNO">MÁS DE UNO</option>
            </select>
          </div>
        </div>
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
          <span>Regresar a Sección 1</span>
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
              <span>Guardar y Continuar a Sección 2.2</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
