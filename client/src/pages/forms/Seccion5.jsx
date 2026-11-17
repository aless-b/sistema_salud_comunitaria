import React, { useState } from 'react';
import { Users, Baby, ShieldCheck, Activity, Heart, ArrowRight, ArrowLeft, Check, Sparkles } from 'lucide-react';

export default function Seccion5({ onComplete, onPrev, familyId }) {
  const [numFamiliares, setNumFamiliares] = useState(1);
  const [activeFamiliarTab, setActiveFamiliarTab] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Generador de objeto familiar por defecto
  const createDefaultFamiliar = (index) => ({
    // Demográficos
    nombre: '',
    edad: '',
    sexo: '',
    parentesco: '',
    escolaridad: '',
    estadoCivil: '',
    ocupacion: '',
    cartillaVacunacion: 'ACTUALIZADA',
    covid1: 'SI',
    covid2: 'SI',
    otrasVacunas: 'NO',

    // Detecciones
    vph: 'No',
    cancerMama: 'No',
    cancerProstata: 'No',
    diabetesMellitus: 'No',
    hipertension: 'No',
    osteoporosis: 'No',
    displipidemia: 'No',
    hipotiroidismo: 'No',
    agudezaVisual: 'No',
    agudezaAuditiva: 'No',
    peso: '',
    talla: '',
    imc: '',

    // Actividad física
    actividadFisica: 'NO',
    deportePractica: 'NINGUNO',
    alteSalud: 'NO',
    temporalidad: 'NA',
    eduSalud: 'NO',

    // Hábitos y adicciones
    fuma: 'NO',
    alcohol: 'NO',
    drogas: 'NO',
    automedica: 'NO',
    otraAdiccion: 'NO',
    nutricion: 'NO',
    desparasitacion: 'NO',

    // Embarazo
    embarazada: 'NO',
    trimestre: 'NA',
    tipoEmbarazo: 'NA',
    controlPrenatal: 'NA',

    // Otros
    lactancia: 'NA',
    motivo: 'NO NECESARIO REFERIR',
    metodoPlan: 'NINGUNO',
    its: 'NINGUNA',
    accidente: 'NINGUNO',
    lugarAccidente: 'NINGUNA',
    lugarViolencia: 'NINGUNA',

    // Pediátrico (0-9)
    bcg: 'Sí',
    hepatitisB: 'Sí',
    hexavalente1: 'Sí',
    hexavalente2: 'Sí',
    hexavalente3: 'Sí',
    hexavalente4: 'Sí',
    rotavirus1: 'Sí',
    rotavirus2: 'Sí',
    neumococo1: 'Sí',
    neumococo2: 'Sí',
    neumococo3: 'Sí',
    influenza1: 'Sí',
    influenza2: 'Sí',
    dpt: 'Sí',
    sabin: 'Sí',
    srp1: 'Sí',
    srp2: 'Sí',

    // Adulto (>9)
    vphVacuna: 'SI',
    td1: 'SI',
    td2: 'SI',
    td3: 'SI',
    tdRefuerso: 'SI',
    sararub: 'SI',
    influAdulto: 'SI',
    neumoAdulto: 'SI',
    hepatitisAdulto: 'SI'
  });

  const [familiares, setFamiliares] = useState([createDefaultFamiliar(0)]);

  const handleNumChange = (val) => {
    const n = Math.max(1, parseInt(val) || 1);
    setNumFamiliares(n);

    setFamiliares(prev => {
      const copy = [...prev];
      if (n > copy.length) {
        for (let i = copy.length; i < n; i++) {
          copy.push(createDefaultFamiliar(i));
        }
      } else {
        copy.length = n;
      }
      return copy;
    });

    if (activeFamiliarTab >= n) {
      setActiveFamiliarTab(n - 1);
    }
  };

  const handleFieldChange = (index, field, value) => {
    setFamiliares(prev => {
      const copy = [...prev];
      const fam = { ...copy[index], [field]: value };

      // Calcular IMC automáticamente si se ingresan peso y talla
      if (field === 'peso' || field === 'talla') {
        const p = parseFloat(field === 'peso' ? value : fam.peso);
        const t = parseFloat(field === 'talla' ? value : fam.talla);
        if (p > 0 && t > 0) {
          const calcImc = (p / (t * t)).toFixed(2);
          fam.imc = calcImc;
        }
      }

      copy[index] = fam;
      return copy;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      // 1. Obtener id de la familia
      let currentId = familyId;
      if (!currentId) {
        const idRes = await fetch('/obtener_id', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        const idData = await idRes.json();
        currentId = idData.id;
      }

      // 2. Obtener id_familiares inicial
      const idpfRes = await fetch('/obtener_id_pf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const idpfData = await idpfRes.json();
      const baseIdPf = Number(idpfData.id_familiares) || 0;

      // 3. Preparar arreglos
      const familiaresPayload = [];
      const pediatricoPayload = [];
      const adultoPayload = [];

      familiares.forEach((fam, index) => {
        const id_fam_actual = baseIdPf + (index + 1);
        const edadNum = parseInt(fam.edad, 10) || 0;

        familiaresPayload.push({
          id_familiares: id_fam_actual,
          nombre: fam.nombre,
          edad: fam.edad,
          sexo: fam.sexo,
          parentesco: fam.parentesco,
          escolaridad: fam.escolaridad,
          estadoCivil: fam.estadoCivil,
          ocupacion: fam.ocupacion,
          cartillaVacunacion: fam.cartillaVacunacion,
          covid1: fam.covid1,
          covid2: fam.covid2,
          otrasVacunas: fam.otrasVacunas,
          vph: fam.vph,
          cancerMama: fam.cancerMama,
          cancerProstata: fam.cancerProstata,
          diabetesMellitus: fam.diabetesMellitus,
          hipertension: fam.hipertension,
          osteoporosis: fam.osteoporosis,
          displipidemia: fam.displipidemia,
          hipotiroidismo: fam.hipotiroidismo,
          agudezaVisual: fam.agudezaVisual,
          agudezaAuditiva: fam.agudezaAuditiva,
          peso: fam.peso,
          talla: fam.talla,
          imc: fam.imc,
          actividadFisica: fam.actividadFisica,
          deportePractica: fam.deportePractica,
          alteSalud: fam.alteSalud,
          temporalidad: fam.temporalidad,
          eduSalud: fam.eduSalud,
          fuma: fam.fuma,
          alcohol: fam.alcohol,
          drogas: fam.drogas,
          automedica: fam.automedica,
          otraAdiccion: fam.otraAdiccion,
          nutricion: fam.nutricion,
          desparasitacion: fam.desparasitacion,
          embarazada: fam.embarazada,
          trimestre: fam.trimestre,
          tipoEmbarazo: fam.tipoEmbarazo,
          controlPrenatal: fam.controlPrenatal,
          lactancia: fam.lactancia,
          motivo: fam.motivo,
          metodoPlan: fam.metodoPlan,
          its: fam.its,
          accidente: fam.accidente,
          lugarAccidente: fam.lugarAccidente,
          lugarViolencia: fam.lugarViolencia,
          id: currentId
        });

        if (edadNum >= 0 && edadNum <= 9) {
          pediatricoPayload.push({
            bcg: fam.bcg,
            hepatitisB: fam.hepatitisB,
            hexavalente1: fam.hexavalente1,
            hexavalente2: fam.hexavalente2,
            hexavalente3: fam.hexavalente3,
            hexavalente4: fam.hexavalente4,
            rotavirus1: fam.rotavirus1,
            rotavirus2: fam.rotavirus2,
            neumococo1: fam.neumococo1,
            neumococo2: fam.neumococo2,
            neumococo3: fam.neumococo3,
            influenza1: fam.influenza1,
            influenza2: fam.influenza2,
            dpt: fam.dpt,
            sabin: fam.sabin,
            srp1: fam.srp1,
            srp2: fam.srp2,
            id_familiares: id_fam_actual
          });
        } else if (edadNum > 9) {
          adultoPayload.push({
            vphVacuna: fam.vphVacuna,
            td1: fam.td1,
            td2: fam.td2,
            td3: fam.td3,
            tdRefuerso: fam.tdRefuerso,
            sararub: fam.sararub,
            influAdulto: fam.influAdulto,
            neumoAdulto: fam.neumoAdulto,
            hepatitisAdulto: fam.hepatitisAdulto,
            id_familiares: id_fam_actual
          });
        }
      });

      // 4. Enviar familiares
      const resFam = await fetch('/guardarFamiliares', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ familiares: familiaresPayload })
      });
      if (!resFam.ok) throw new Error('Error al guardar datos de familiares');

      // 5. Enviar vacunas si hay datos
      if (pediatricoPayload.length > 0 || adultoPayload.length > 0) {
        await fetch('/guardarVacunas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pediatrico: pediatricoPayload,
            adulto: adultoPayload
          })
        });
      }

      onComplete({
        totalFamiliares: familiaresPayload.length,
        pediatricos: pediatricoPayload.length,
        adultos: adultoPayload.length
      });
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error al guardar los datos de familiares y vacunas');
    } finally {
      setSubmitting(false);
    }
  };

  const currentFam = familiares[activeFamiliarTab] || familiares[0];
  const edadActual = parseInt(currentFam?.edad, 10);
  const esPediatrico = !isNaN(edadActual) && edadActual >= 0 && edadActual <= 9;
  const esAdulto = !isNaN(edadActual) && edadActual > 9;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Selector de número de familiares */}
      <div className="bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1a3b5d]">Sección 5: Padrón Familiar, Detecciones e Inmunización</h3>
              <p className="text-xs text-slate-500">Censo individualizado de integrantes, esquema vacunal y detección clínica</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs font-bold uppercase text-[#1a3b5d]">Total de Familiares:</label>
            <input
              type="number"
              min="1"
              max="25"
              value={numFamiliares}
              onChange={(e) => handleNumChange(e.target.value)}
              required
              className="w-20 px-3 py-1.5 rounded-xl border border-sky-200 bg-white font-bold text-center text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>
        </div>

        {/* Pestañas de Navegación entre Familiares */}
        <div className="flex items-center space-x-2 overflow-x-auto pt-5 border-t border-slate-100 mt-5">
          {familiares.map((f, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveFamiliarTab(i)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeFamiliarTab === i
                  ? 'bg-[#1a3b5d] text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <span>Familiar #{i + 1}</span>
              {f.nombre && <span className="opacity-80 font-normal">({f.nombre.split(' ')[0]})</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Contenido del Familiar Activo */}
      <div className="space-y-6">
        {/* 1. Datos Demográficos */}
        <div className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h4 className="text-base font-bold text-[#1a3b5d]">
              Datos Demográficos del Familiar #{activeFamiliarTab + 1}
            </h4>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-100 text-[#085a8d]">
              Paso 1 de 4
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Nombre Completo *</label>
              <input
                type="text"
                placeholder="Nombre y apellidos"
                value={currentFam.nombre}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'nombre', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Edad (Años) *</label>
              <input
                type="number"
                min="0"
                max="125"
                placeholder="Ej. 28"
                value={currentFam.edad}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'edad', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Sexo *</label>
              <select
                value={currentFam.sexo}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'sexo', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="">(Seleccione)</option>
                <option value="HOMBRE">HOMBRE</option>
                <option value="MUJER">MUJER</option>
                <option value="NA">NA</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Parentesco *</label>
              <select
                value={currentFam.parentesco}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'parentesco', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="">(Seleccione)</option>
                <option value="PADRE">PADRE</option>
                <option value="MADRE">MADRE</option>
                <option value="HIJ@">HIJ@</option>
                <option value="ABUELO">ABUELO</option>
                <option value="TIO">TÍO</option>
                <option value="PRIMO">PRIMO</option>
                <option value="SOBRINO">SOBRINO</option>
                <option value="OTRO">OTRO</option>
                <option value="NA">NA</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Escolaridad *</label>
              <select
                value={currentFam.escolaridad}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'escolaridad', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="">(Seleccione)</option>
                <option value="NI LEER NI ESCRIBIR">NI LEER NI ESCRIBIR</option>
                <option value="ESCRIBE Y LEE, NO FUE A LA ESCUELA">ESCRIBE Y LEE (NO FUE ESCUELA)</option>
                <option value="PRIMARIA INCOMPLETA">PRIMARIA INCOMPLETA</option>
                <option value="PRIMARIA COMPLETA">PRIMARIA COMPLETA</option>
                <option value="SECUNDARIA INCOMPLETA">SECUNDARIA INCOMPLETA</option>
                <option value="SECUNDARIA COMPLETA">SECUNDARIA COMPLETA</option>
                <option value="PREPARATORIA">PREPARATORIA</option>
                <option value="TECNICO">TÉCNICO</option>
                <option value="PROFESIONAL">PROFESIONAL</option>
                <option value="NA">NA</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Estado Civil *</label>
              <select
                value={currentFam.estadoCivil}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'estadoCivil', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="">(Seleccione)</option>
                <option value="SOLTERO">SOLTERO</option>
                <option value="CASADO">CASADO</option>
                <option value="DIVORCIADO">DIVORCIADO</option>
                <option value="VIUDO">VIUDO</option>
                <option value="UNION LIBRE">UNIÓN LIBRE</option>
                <option value="SEPARADO">SEPARADO</option>
                <option value="NA">NA</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Ocupación *</label>
              <select
                value={currentFam.ocupacion}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'ocupacion', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="">(Seleccione)</option>
                <option value="HOGAR">HOGAR</option>
                <option value="CAMPO">CAMPO</option>
                <option value="EMPLEADO">EMPLEADO</option>
                <option value="COMERCIANTE">COMERCIANTE</option>
                <option value="ESTUDIANE">ESTUDIANTE</option>
                <option value="OTRO">OTRO</option>
                <option value="NA">NA</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Cartilla Vacunación *</label>
              <select
                value={currentFam.cartillaVacunacion}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'cartillaVacunacion', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="ACTUALIZADA">ACTUALIZADA</option>
                <option value="NO ACTUALIZADA">NO ACTUALIZADA</option>
                <option value="NO TIENE">NO TIENE</option>
                <option value="DICE QUE SI, PERO NO LA MUESTRA">DICE QUE SÍ, NO MUESTRA</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">COVID-19 Dosis 1 *</label>
              <select
                value={currentFam.covid1}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'covid1', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="SI">SI</option>
                <option value="NO">NO</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">COVID-19 Dosis 2 *</label>
              <select
                value={currentFam.covid2}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'covid2', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="SI">SI</option>
                <option value="NO">NO</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Otras Vacunas *</label>
              <select
                value={currentFam.otrasVacunas}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'otrasVacunas', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="SI">SI</option>
                <option value="NO">NO</option>
              </select>
            </div>
          </div>
        </div>

        {/* 2. Inmunización Específica (Pediátrico vs Adulto según edad) */}
        {esPediatrico && (
          <div className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 text-indigo-700 pb-2 border-b border-indigo-100">
              <Baby className="w-5 h-5" />
              <h4 className="text-base font-bold">Esquema Pediátrico Universal (0 a 9 Años)</h4>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {[
                { k: 'bcg', l: 'BCG' },
                { k: 'hepatitisB', l: 'Hepatitis B' },
                { k: 'hexavalente1', l: 'Hexavalente 1' },
                { k: 'hexavalente2', l: 'Hexavalente 2' },
                { k: 'hexavalente3', l: 'Hexavalente 3' },
                { k: 'hexavalente4', l: 'Hexavalente 4' },
                { k: 'rotavirus1', l: 'Rotavirus 1' },
                { k: 'rotavirus2', l: 'Rotavirus 2' },
                { k: 'neumococo1', l: 'Neumococo 1' },
                { k: 'neumococo2', l: 'Neumococo 2' },
                { k: 'neumococo3', l: 'Neumococo 3' },
                { k: 'influenza1', l: 'Influenza 1' },
                { k: 'influenza2', l: 'Influenza 2' },
                { k: 'dpt', l: 'DPT' },
                { k: 'sabin', l: 'Sabin' },
                { k: 'srp1', l: 'SRP 1' },
                { k: 'srp2', l: 'SRP 2' },
              ].map(vac => (
                <div key={vac.k}>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">{vac.l}</label>
                  <select
                    value={currentFam[vac.k]}
                    onChange={(e) => handleFieldChange(activeFamiliarTab, vac.k, e.target.value)}
                    required
                    className="w-full px-2 py-1.5 rounded-lg border border-sky-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#74a1a8]"
                  >
                    <option value="Sí">Sí</option>
                    <option value="No">No</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {esAdulto && (
          <div className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 text-emerald-700 pb-2 border-b border-emerald-100">
              <ShieldCheck className="w-5 h-5" />
              <h4 className="text-base font-bold">Esquema de Vacunación para Adultos (&gt; 9 Años)</h4>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {[
                { k: 'vphVacuna', l: 'VPH Vacuna' },
                { k: 'td1', l: 'TD 1' },
                { k: 'td2', l: 'TD 2' },
                { k: 'td3', l: 'TD 3' },
                { k: 'tdRefuerso', l: 'TD Refuerzo' },
                { k: 'sararub', l: 'Sarampión/Rubeola' },
                { k: 'influAdulto', l: 'Anti-influenza' },
                { k: 'neumoAdulto', l: 'Antineumocócica' },
                { k: 'hepatitisAdulto', l: 'Hepatitis B' },
              ].map(vac => (
                <div key={vac.k}>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">{vac.l}</label>
                  <select
                    value={currentFam[vac.k]}
                    onChange={(e) => handleFieldChange(activeFamiliarTab, vac.k, e.target.value)}
                    required
                    className="w-full px-2 py-1.5 rounded-lg border border-sky-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#74a1a8]"
                  >
                    <option value="SI">SI</option>
                    <option value="NO">NO</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Somatometría y Detecciones Clínicas */}
        <div className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-teal-800">
              <Activity className="w-5 h-5" />
              <h4 className="text-base font-bold">Somatometría y Detección de Enfermedades Crónicas</h4>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800">
              Paso 3 de 4
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-3 border-b border-slate-100">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Peso (kg) *</label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="250"
                placeholder="Ej. 70.5"
                value={currentFam.peso}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'peso', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Talla (m) *</label>
              <input
                type="number"
                step="0.01"
                min="0.3"
                max="2.5"
                placeholder="Ej. 1.68"
                value={currentFam.talla}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'talla', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">IMC Calculado (kg/m²)</label>
              <input
                type="number"
                step="0.01"
                readOnly
                value={currentFam.imc}
                placeholder="Automático"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-teal-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {[
              { k: 'vph', l: 'VPH Positivo' },
              { k: 'cancerMama', l: 'Cáncer de Mama' },
              { k: 'cancerProstata', l: 'Cáncer de Próstata' },
              { k: 'diabetesMellitus', l: 'Diabetes Mellitus' },
              { k: 'hipertension', l: 'Hipertensión' },
              { k: 'osteoporosis', l: 'Osteoporosis' },
              { k: 'displipidemia', l: 'Dislipidemia' },
              { k: 'hipotiroidismo', l: 'Hipotiroidismo' },
              { k: 'agudezaVisual', l: 'Alt. Agudeza Visual' },
              { k: 'agudezaAuditiva', l: 'Alt. Auditiva' },
            ].map(det => (
              <div key={det.k}>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">{det.l}</label>
                <select
                  value={currentFam[det.k]}
                  onChange={(e) => handleFieldChange(activeFamiliarTab, det.k, e.target.value)}
                  required
                  className="w-full px-2 py-1.5 rounded-lg border border-sky-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#74a1a8]"
                >
                  <option value="No">No</option>
                  <option value="Sí">Sí</option>
                  <option value="NA">NA</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Información Complementaria (Embarazo, Hábitos, Estilo de Vida) */}
        <div className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-slate-800">
              <Heart className="w-5 h-5 text-rose-500" />
              <h4 className="text-base font-bold">Estilo de Vida, Prevención y Salud Reproductiva</h4>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
              Paso 4 de 4
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Actividad Física *</label>
              <select
                value={currentFam.actividadFisica}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'actividadFisica', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="NO">NO</option>
                <option value="SI">SI</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Fuma Tabaco *</label>
              <select
                value={currentFam.fuma}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'fuma', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="NO">NO</option>
                <option value="SI">SI</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Consume Alcohol *</label>
              <select
                value={currentFam.alcohol}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'alcohol', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="NO">NO</option>
                <option value="SI">SI</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">¿Está Embarazada? *</label>
              <select
                value={currentFam.embarazada}
                onChange={(e) => handleFieldChange(activeFamiliarTab, 'embarazada', e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-sky-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              >
                <option value="NO">NO</option>
                <option value="SI">SI</option>
                <option value="NA">NA</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Controles de Navegación del Asistente */}
      <div className="flex justify-between items-center pt-2">
        <button
          type="button"
          onClick={onPrev}
          className="flex items-center gap-2 px-6 py-3 border border-sky-200 bg-white hover:bg-sky-50 text-slate-700 font-bold rounded-2xl shadow-sm transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Regresar a Sección 4</span>
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 px-8 py-3.5 bg-[#4caf50] hover:bg-[#388e3c] text-white font-bold rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 text-base"
        >
          {submitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Concluyendo Censo y Guardando...</span>
            </>
          ) : (
            <>
              <Check className="w-5 h-5" />
              <span>Finalizar y Guardar Censo Completo</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
