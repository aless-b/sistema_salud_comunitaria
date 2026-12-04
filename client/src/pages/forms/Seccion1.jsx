import React, { useState } from 'react';
import { estadosYmunicipios, paises } from '../../data/estadosMunicipios';
import { ArrowRight, CheckCircle2, UserCheck, MapPin, Globe2, ShieldCheck, Lock, ExternalLink } from 'lucide-react';
import AvisoPrivacidadModal from '../../components/AvisoPrivacidadModal';

export default function Seccion1({ onComplete, initialData = {} }) {
  const [consentimiento, setConsentimiento] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [formData, setFormData] = useState({
    jurisdiccion: initialData.jurisdiccion || '',
    responsable: initialData.responsable || '',
    estado: initialData.estado || '',
    municipio: initialData.municipio || '',
    calle: initialData.calle || '',
    exterior: initialData.exterior || '',
    manzana: initialData.manzana || '',
    conformacion: initialData.conformacion || '',
    integrantes: initialData.integrantes || '',
    procedencia: initialData.procedencia || '',
    religion: initialData.religion || '',
    ss: initialData.ss || '',
    dinero: initialData.dinero || '',
    no_emigrados: initialData.no_emigrados || '0',
    lugar_emigrados: initialData.lugar_emigrados || 'NO APLICA',
    motivo: initialData.motivo || 'NO APLICA',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'estado') {
      setFormData(prev => ({
        ...prev,
        estado: value,
        municipio: '' // reiniciar municipio al cambiar estado
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!consentimiento) {
      setError('Por cumplimiento legal (LGPDPPSO), es obligatorio confirmar que se obtuvo el consentimiento informado de la persona entrevistada antes de registrar sus datos.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/submit-form', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!res.ok) throw new Error('Error al registrar datos familiares');
      
      // Obtener el ID insertado para asegurar la vinculación de pasos posteriores
      const idRes = await fetch('/obtener_id', { method: 'POST', headers: { 'Content-Type': 'application/json' } });
      const idData = await idRes.json();

      onComplete({ ...formData, familyId: idData.id });
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error al guardar los datos');
    } finally {
      setSubmitting(false);
    }
  };

  const municipiosDisponibles = formData.estado ? estadosYmunicipios[formData.estado] || [] : [];
  const listaEstados = Object.keys(estadosYmunicipios);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Tarjeta de Aviso de Privacidad y Consentimiento Informado */}
      <div className="bg-gradient-to-r from-sky-50 to-indigo-50/50 rounded-2xl border-2 border-sky-200 p-6 sm:p-7 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-sky-200/80">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#1a3b5d] text-[#f0c483] flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-extrabold text-[#1a3b5d]">
                  Consentimiento Informado y Protección de Datos
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                  Obligatorio (LGPDPPSO)
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Cumplimiento normativo del Centro de Ciencias de la Salud • UAA
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPrivacyModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-sky-50 text-[#085a8d] border border-sky-300 text-xs font-bold transition shadow-sm self-start sm:self-auto"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Consultar Aviso Integral</span>
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          En cumplimiento de la <strong>Ley General de Protección de Datos Personales en Posesión de Sujetos Obligados</strong>, 
          los datos de salud física, somatometría, antecedentes clínicos, vacunación pediátrica y condiciones de vulnerabilidad 
          recabados en este instrumento son clasificados como <strong>Datos Personales Sensibles</strong> y serán tratados con estricta 
          confidencialidad para fines docentes y de diagnóstico epidemiológico universitario.
        </p>

        {/* Casilla de verificación de consentimiento */}
        <label className="flex items-start space-x-3 cursor-pointer p-3.5 rounded-xl bg-white border border-sky-200 hover:border-sky-400 transition-colors">
          <input
            type="checkbox"
            checked={consentimiento}
            onChange={(e) => setConsentimiento(e.target.checked)}
            required
            className="w-5 h-5 rounded border-sky-300 text-[#1a3b5d] focus:ring-[#74a1a8] mt-0.5 cursor-pointer accent-[#1a3b5d]"
          />
          <div className="text-xs sm:text-sm text-slate-800 leading-normal">
            <span className="font-bold text-[#1a3b5d]">
              Certifico que informé a la persona entrevistada / jefe/a de familia
            </span> sobre los objetivos pedagógicos y de salud comunitaria de este censo, y 
            <strong> otorgó de manera libre, previa e informada su consentimiento</strong> para el registro confidencial de los datos de su núcleo familiar.
          </div>
        </label>
      </div>

      {/* Tarjeta 1: Datos de Identificación */}
      <div className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center space-x-3 pb-3 border-b border-sky-100">
          <div className="p-2.5 rounded-xl bg-sky-50 text-[#085a8d] border border-sky-200">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1a3b5d]">Sección 1: Datos de Identificación</h3>
            <p className="text-xs text-slate-500">Jurisdicción sanitaria y jefatura del hogar</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Jurisdicción Sanitaria *
            </label>
            <select
              name="jurisdiccion"
              value={formData.jurisdiccion}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione una opción)</option>
              <option value="AGS, SAN FCO. DE LOS ROMO, EL LLANO, JESUS MARIA">
                AGS, SAN FCO. DE LOS ROMO, EL LLANO, JESUS MARIA
              </option>
              <option value="ASIENTOS, COSIO, PABELLON DE ARTEAGA, RINCÓN DE ROMOS, SAN JOSÉ DE GRACIA, TEPEZALÁ">
                ASIENTOS, COSIO, PABELLON DE ARTEAGA, RINCÓN DE ROMOS, SAN JOSÉ DE GRACIA, TEPEZALÁ
              </option>
              <option value="CALVILLO">CALVILLO</option>
              <option value="OTRA">OTRA</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Responsable de Familia *
            </label>
            <select
              name="responsable"
              value={formData.responsable}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione uno)</option>
              <option value="PADRE">PADRE</option>
              <option value="MADRE">MADRE</option>
              <option value="HIJO">HIJO</option>
              <option value="OTRO">OTRO</option>
              <option value="MÁS DE UNO">MÁS DE UNO</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tarjeta 2: Datos Familiares y Demográficos */}
      <div className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center space-x-3 pb-3 border-b border-sky-100">
          <div className="p-2.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1a3b5d]">Sección 1: Ubicación y Estructura Familiar</h3>
            <p className="text-xs text-slate-500">Domicilio, conformación de la unidad e ingresos</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Estado *
            </label>
            <select
              name="estado"
              value={formData.estado}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione un estado)</option>
              {listaEstados.map(e => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Municipio *
            </label>
            <select
              name="municipio"
              value={formData.municipio}
              onChange={handleChange}
              required
              disabled={!formData.estado}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8] disabled:bg-slate-100 disabled:cursor-not-allowed"
            >
              <option value="">(Seleccione un municipio)</option>
              {municipiosDisponibles.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Calle *
            </label>
            <input
              type="text"
              name="calle"
              placeholder="Ej. Ignacio Zaragoza"
              value={formData.calle}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Número Exterior *
            </label>
            <input
              type="number"
              name="exterior"
              placeholder="Ej. 104"
              value={formData.exterior}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Número de Manzana *
            </label>
            <input
              type="number"
              name="manzana"
              placeholder="Ej. 12"
              value={formData.manzana}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Conformación Familiar *
            </label>
            <select
              name="conformacion"
              value={formData.conformacion}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione tipo)</option>
              <option value="NUCLEAR">NUCLEAR</option>
              <option value="EXTENSA">EXTENSA</option>
              <option value="RECONSTRUIDA">RECONSTRUIDA</option>
              <option value="DE UN PORGENITOR">DE UN PROGENITOR</option>
              <option value="ADOPTIVA">ADOPTIVA</option>
              <option value="LAZOS AFECTIVOS">LAZOS AFECTIVOS</option>
              <option value="PAREJAS DEL MISMO SEXO">PAREJAS DEL MISMO SEXO</option>
              <option value="DE UN SOLO INTEGRANTE">DE UN SOLO INTEGRANTE</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Número de Integrantes *
            </label>
            <input
              type="number"
              min="1"
              name="integrantes"
              placeholder="Ej. 4"
              value={formData.integrantes}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Lugar de Procedencia *
            </label>
            <select
              name="procedencia"
              value={formData.procedencia}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione estado)</option>
              {listaEstados.map(e => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Religión *
            </label>
            <input
              type="text"
              name="religion"
              placeholder="Ej. Católica"
              value={formData.religion}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Seguridad Social *
            </label>
            <input
              type="text"
              name="ss"
              placeholder="Ej. IMSS, ISSSTE, Ninguna"
              value={formData.ss}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Ingreso Mensual Familiar Total (MXN) *
            </label>
            <select
              name="dinero"
              value={formData.dinero}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              <option value="">(Seleccione rango de ingreso)</option>
              <option value="MENOS DE 2,000">MENOS DE $2,000</option>
              <option value="2,001 - 3,000">$2,001 - $3,000</option>
              <option value="3,001 - 4,000">$3,001 - $4,000</option>
              <option value="4,001 - 5,000">$4,001 - $5,000</option>
              <option value="5,001 - 6,000">$5,001 - $6,000</option>
              <option value="6,001 - 7,000">$6,001 - $7,000</option>
              <option value="7,001 - 8,000">$7,001 - $8,000</option>
              <option value="MÁS DE 8,000">MÁS DE $8,000</option>
              <option value="NO INFO">NO ESPECIFICADO / NO INFO</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tarjeta 3: Emigración */}
      <div className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center space-x-3 pb-3 border-b border-sky-100">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
            <Globe2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1a3b5d]">Sección 1: Fenómeno de Emigración</h3>
            <p className="text-xs text-slate-500">Familiares en el extranjero y motivos de traslado</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Familiares Emigrados *
            </label>
            <input
              type="number"
              min="0"
              name="no_emigrados"
              placeholder="0"
              value={formData.no_emigrados}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Lugar de Emigración *
            </label>
            <select
              name="lugar_emigrados"
              value={formData.lugar_emigrados}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            >
              {paises.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#1a3b5d] mb-1.5">
              Motivo de Emigración *
            </label>
            <input
              type="text"
              name="motivo"
              placeholder="Ej. Laboral, Estudio, Reunificación"
              value={formData.motivo}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Botón de Envío y Continuación */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={submitting || !consentimiento}
          className="flex items-center gap-2 px-8 py-3.5 bg-[#74a1a8] hover:bg-[#f0c483] hover:text-[#1a3b5d] text-white font-bold rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 text-base"
        >
          {submitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Guardando Datos...</span>
            </>
          ) : (
            <>
              <span>Guardar y Continuar a Sección 2</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>

      {/* Modal de Aviso de Privacidad Integral */}
      <AvisoPrivacidadModal
        isOpen={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />
    </form>
  );
}
