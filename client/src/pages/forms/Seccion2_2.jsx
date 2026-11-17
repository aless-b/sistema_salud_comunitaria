import React, { useState } from 'react';
import { Droplet, ArrowRight, ArrowLeft } from 'lucide-react';

export default function Seccion2_2({ onComplete, onPrev, initialData = {} }) {
  const [formData, setFormData] = useState({
    tipo_combustible: initialData.tipo_combustible || '',
    luz: initialData.luz || '',
    fuente_agua: initialData.fuente_agua || '',
    agua_casa: initialData.agua_casa || '',
    agua_consumo: initialData.agua_consumo || '',
    manos_comer: initialData.manos_comer || '',
    manos_wc: initialData.manos_wc || '',
    higiene_bucal: initialData.higiene_bucal || '',
    ducha: initialData.ducha || '',
    desecho: initialData.desecho || '',
    basura: initialData.basura || '',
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
      const res = await fetch('/guardar_servicios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!res.ok) throw new Error('Error al registrar servicios básicos');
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
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-800 border border-blue-200">
            <Droplet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1a3b5d]">Sección 2.2: Saneamiento - Servicios Básicos e Higiene</h3>
            <p className="text-xs text-slate-500">Acceso a agua potable, saneamiento e higiene personal intradomiciliaria</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Tipo de Combustible *
            </label>
            <select
              name="tipo_combustible"
              value={formData.tipo_combustible}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione uno)</option>
              <option value="GAS">GAS</option>
              <option value="PETROLEO">PETRÓLEO</option>
              <option value="LEÑA">LEÑA</option>
              <option value="CARBON">CARBÓN</option>
              <option value="OTRO">OTRO</option>
              <option value="MAS DE UNO">MÁS DE UNO</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Luz Eléctrica *
            </label>
            <select
              name="luz"
              value={formData.luz}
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
              Fuente de Agua *
            </label>
            <select
              name="fuente_agua"
              value={formData.fuente_agua}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione uno)</option>
              <option value="POZO">POZO</option>
              <option value="MANANTIAL">MANANTIAL</option>
              <option value="NORIA">NORIA</option>
              <option value="RIOS">RÍOS</option>
              <option value="OTRO">OTRO</option>
              <option value="MAS DE UNO">MÁS DE UNO</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              ¿Cómo Llega el Agua a Casa? *
            </label>
            <select
              name="agua_casa"
              value={formData.agua_casa}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione uno)</option>
              <option value="ENTUBADA">ENTUBADA</option>
              <option value="ACARREO">ACARREO</option>
              <option value="PIPA">PIPA</option>
              <option value="MANQUERA">MANGUERA</option>
              <option value="OTRO">OTRO</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Agua de Consumo Humano *
            </label>
            <select
              name="agua_consumo"
              value={formData.agua_consumo}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione uno)</option>
              <option value="GARRAFON">GARRAFÓN</option>
              <option value="HERVIDA">HERVIDA</option>
              <option value="CLORADA">CLORADA</option>
              <option value="FILTRADA">FILTRADA</option>
              <option value="LLAVE">LLAVE</option>
              <option value="OTRO">OTRO</option>
              <option value="MAS DE UNO">MÁS DE UNO</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Lavado de Manos Previo a Comer *
            </label>
            <select
              name="manos_comer"
              value={formData.manos_comer}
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
              Lavado de Manos Posterior al WC *
            </label>
            <select
              name="manos_wc"
              value={formData.manos_wc}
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
              Frecuencia de Higiene Bucal *
            </label>
            <select
              name="higiene_bucal"
              value={formData.higiene_bucal}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione frecuencia)</option>
              <option value="UNA VEZ AL DIA">UNA VEZ AL DÍA</option>
              <option value="DOS VECES AL DIA">DOS VECES AL DÍA</option>
              <option value="TRES VECES AL DIA">TRES VECES AL DÍA</option>
              <option value="UNA VEZ POR SEMANA">UNA VEZ POR SEMANA</option>
              <option value="UNA VEZ AL MES">UNA VEZ AL MES</option>
              <option value="NUNCA">NUNCA</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Frecuencia de Baño Completo *
            </label>
            <select
              name="ducha"
              value={formData.ducha}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione frecuencia)</option>
              <option value="DIARIAMENT">DIARIAMENTE</option>
              <option value="CADA 2 DIAS">CADA 2 DÍAS</option>
              <option value="CADA 3 DIAS">CADA 3 DÍAS</option>
              <option value="CADA 4 DIAS">CADA 4 DÍAS</option>
              <option value="TARDA 5 O MAS">TARDA 5 O MÁS</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Manejo de Desecho de Excretas *
            </label>
            <select
              name="desecho"
              value={formData.desecho}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione tipo)</option>
              <option value="DRENAJE">DRENAJE</option>
              <option value="LETRINA">LETRINA</option>
              <option value="AIRE LIBRE">AIRE LIBRE</option>
              <option value="OTRO">OTRO</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Tratamiento y Disposición de Basura *
            </label>
            <select
              name="basura"
              value={formData.basura}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione disposición)</option>
              <option value="SERVICIO MUNICIPAL">SERVICIO MUNICIPAL</option>
              <option value="QUEMADA">QUEMADA</option>
              <option value="ACUMULADA">ACUMULADA</option>
              <option value="TIRA A CIELO ABIERTO">TIRA A CIELO ABIERTO</option>
              <option value="MAS DE UNO">MÁS DE UNO</option>
              <option value="OTRO">OTRO</option>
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
          <span>Regresar a Sección 2</span>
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
              <span>Guardar y Continuar a Sección 2.3</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
