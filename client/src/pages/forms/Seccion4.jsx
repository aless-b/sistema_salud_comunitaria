import React, { useState } from 'react';
import { Utensils, ArrowRight, ArrowLeft } from 'lucide-react';

export default function Seccion4({ onComplete, onPrev, familyId }) {
  const [formData, setFormData] = useState({
    frutas_verduras: '',
    cereales: '',
    leguminosas: '',
    garrafon: '',
    comidas: '',
    comer_tele: '',
    comer_reunion: '',
    comer_colaciones: '',
    comida_fuerte: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const frecuenciasConsumo = [
    'NO LOS CONSUME',
    'UNA POR SEMANA',
    'DOS POR SEMANA',
    'TRES POR SEMANA',
    'CUATRO POR SEMANA',
    'CINCO POR SEMANA',
    'SEIS POR SEMANA',
    'SIETE POR SEMANA'
  ];

  const frecuenciasHabitos = [
    'SIEMPRE',
    'A VECES',
    'CASI NUNCA',
    'NUNCA'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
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

      const payload = [{
        ...formData,
        id: currentId
      }];

      const res = await fetch('/guardar_habitos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ alimentacion: payload })
      });

      if (!res.ok) throw new Error('Error al registrar hábitos alimenticios');
      onComplete({ alimentacion: payload, familyId: currentId });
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
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1a3b5d]">Sección 4: Hábitos Alimenticios y Nutrición</h3>
            <p className="text-xs text-slate-500">Patrones de consumo por grupos alimenticios, ingesta de agua e higiene de la alimentación</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Frutas y Verduras *
            </label>
            <select
              name="frutas_verduras"
              value={formData.frutas_verduras}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione frecuencia)</option>
              {frecuenciasConsumo.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Cereales y Tubérculos *
            </label>
            <select
              name="cereales"
              value={formData.cereales}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione frecuencia)</option>
              {frecuenciasConsumo.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Leguminosas y Origen Animal *
            </label>
            <select
              name="leguminosas"
              value={formData.leguminosas}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione frecuencia)</option>
              {frecuenciasConsumo.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Garrafones de Agua por Semana *
            </label>
            <select
              name="garrafon"
              value={formData.garrafon}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione consumo)</option>
              <option value="1 O menos">1 O MENOS</option>
              <option value="DE 2 A 3">DE 2 A 3</option>
              <option value="DE 4 A 5">DE 4 A 5</option>
              <option value="MAS DE 5">MÁS DE 5</option>
              <option value="NA">NO APLICA (NA)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Número de Comidas al Día *
            </label>
            <input
              type="number"
              min="1"
              max="10"
              name="comidas"
              placeholder="Ej. 3"
              value={formData.comidas}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Comen Frente al Televisor *
            </label>
            <select
              name="comer_tele"
              value={formData.comer_tele}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione frecuencia)</option>
              {frecuenciasHabitos.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Se Reúnen en Familia para Comer *
            </label>
            <select
              name="comer_reunion"
              value={formData.comer_reunion}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione frecuencia)</option>
              {frecuenciasHabitos.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Consumo de Colaciones / Refrigerios *
            </label>
            <select
              name="comer_colaciones"
              value={formData.comer_colaciones}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione frecuencia)</option>
              {frecuenciasHabitos.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Comida Principal del Día *
            </label>
            <select
              name="comida_fuerte"
              value={formData.comida_fuerte}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione tiempo)</option>
              <option value="ALMUERZO">ALMUERZO</option>
              <option value="COMIDA">COMIDA</option>
              <option value="CENA">CENA</option>
              <option value="CON IGUALES DE FUERTES">SON IGUAL DE FUERTES</option>
              <option value="SON IGUAL DE LIGERAS">SON IGUAL DE LIGERAS</option>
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
          <span>Regresar a Sección 3.2</span>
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
              <span>Guardar y Continuar a Sección 5</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
