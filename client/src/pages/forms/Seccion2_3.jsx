import React, { useState } from 'react';
import { Dog, ArrowRight, ArrowLeft } from 'lucide-react';

export default function Seccion2_3({ onComplete, onPrev, initialData = {} }) {
  const [formData, setFormData] = useState({
    fauna_nociva: initialData.fauna_nociva || '',
    animales_domesticos: initialData.animales_domesticos || '',
    animales_vacunados: initialData.animales_vacunados || '',
    expende_productos: initialData.expende_productos || '',
    permiso_reglamentario: initialData.permiso_reglamentario || '',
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
      const res = await fetch('/guardar_animales', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!res.ok) throw new Error('Error al guardar datos de animales y mascotas');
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
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
            <Dog className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1a3b5d]">Sección 2.3: Animales, Mascotas y Fauna Nociva</h3>
            <p className="text-xs text-slate-500">Factores de riesgo biológico y control de vectores en el peridomicilio</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Presencia de Fauna Nociva *
            </label>
            <select
              name="fauna_nociva"
              value={formData.fauna_nociva}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione vector)</option>
              <option value="RATAS">RATAS</option>
              <option value="MOSCAS">MOSCAS</option>
              <option value="ARACNIDOS">ARÁCNIDOS</option>
              <option value="CUCARACHAS">CUCARACHAS</option>
              <option value="PULGAS">PULGAS</option>
              <option value="PIOJOS">PIOJOS</option>
              <option value="OTRO">OTRO</option>
              <option value="MAS DE UNO">MÁS DE UNO</option>
              <option value="NINGUNO">NINGUNO</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Animales Domésticos *
            </label>
            <select
              name="animales_domesticos"
              value={formData.animales_domesticos}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione especie)</option>
              <option value="AVE">AVE</option>
              <option value="PERRO">PERRO</option>
              <option value="GATO">GATO</option>
              <option value="PEZ">PEZ</option>
              <option value="OTRO">OTRO</option>
              <option value="MAS DE UNO">MÁS DE UNO</option>
              <option value="NINGUNO">NINGUNO</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Animales Vacunados *
            </label>
            <select
              name="animales_vacunados"
              value={formData.animales_vacunados}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione estado)</option>
              <option value="SI">SI</option>
              <option value="NO">NO</option>
              <option value="NA">NO APLICA (NA)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              ¿Expende Productos en Vivienda? *
            </label>
            <select
              name="expende_productos"
              value={formData.expende_productos}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione tipo)</option>
              <option value="ALIMENTO">ALIMENTO</option>
              <option value="BEBIDA">BEBIDA</option>
              <option value="OTROS">OTROS</option>
              <option value="NA">NO APLICA (NA)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Permiso Reglamentario Comercial *
            </label>
            <select
              name="permiso_reglamentario"
              value={formData.permiso_reglamentario}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione estatus)</option>
              <option value="SI">SI</option>
              <option value="NO">NO</option>
              <option value="EN TRAMITE">EN TRÁMITE</option>
              <option value="NA">NO APLICA (NA)</option>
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
          <span>Regresar a Sección 2.2</span>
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
              <span>Guardar y Continuar a Sección 3.1</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
