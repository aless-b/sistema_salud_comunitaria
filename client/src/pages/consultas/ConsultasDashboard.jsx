import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Dog, 
  Baby, 
  Utensils, 
  Skull, 
  Activity, 
  Droplets, 
  Users,
  BarChart3,
  ArrowRight,
  Home,
  FileSpreadsheet,
  FileText
} from 'lucide-react';
import ExportButtons from '../../components/ExportButtons';
import { exportToExcel, exportToPDF } from '../../utils/exportUtils';

import AdultosVacunados from './AdultosVacunados';
import AnimalesVacunados from './AnimalesVacunados';
import PediatriaReport from './PediatriaReport';
import HabitosReport from './HabitosReport';
import MortalidadReport from './MortalidadReport';
import MorbilidadReport from './MorbilidadReport';
import ServiciosReport from './ServiciosReport';
import FamiliaresReport from './FamiliaresReport';

export default function ConsultasDashboard({ onGoHome }) {
  const [selectedModule, setSelectedModule] = useState(null);
  const [exportingConsolidado, setExportingConsolidado] = useState(false);

  const fetchAllModulesData = async () => {
    const [
      resAdultos,
      resAnimales,
      resPediatria,
      resHabitos,
      resMortalidad,
      resEdadesMortalidad,
      resNecesidades,
      resServicios,
      resImc
    ] = await Promise.all([
      fetch('/porcentaje_adultos_vacunados').then(r => r.json()).catch(() => []),
      fetch('/animales-vacunados').then(r => r.json()).catch(() => []),
      fetch('/porcentaje-vacunados').then(r => r.json()).catch(() => []),
      fetch('/promedio-comidas').then(r => r.json()).catch(() => []),
      fetch('/datos-mortalidad').then(r => r.json()).catch(() => []),
      fetch('/edad-promedio-por-estado').then(r => r.json()).catch(() => []),
      fetch('/necesidades').then(r => r.json()).catch(() => []),
      fetch('/pobreza_servicios').then(r => r.json()).catch(() => []),
      fetch('/imc_promedio').then(r => r.json()).catch(() => [])
    ]);

    return {
      adultos: Array.isArray(resAdultos) ? resAdultos : [],
      animales: Array.isArray(resAnimales) ? resAnimales : [],
      pediatria: Array.isArray(resPediatria) ? resPediatria : [],
      habitos: Array.isArray(resHabitos) ? resHabitos : [],
      mortalidad: Array.isArray(resMortalidad) ? resMortalidad : [],
      edadesMortalidad: Array.isArray(resEdadesMortalidad) ? resEdadesMortalidad : [],
      necesidades: Array.isArray(resNecesidades) ? resNecesidades : [],
      servicios: Array.isArray(resServicios) ? resServicios : [],
      imc: Array.isArray(resImc) ? resImc : []
    };
  };

  const handleExportConsolidadoExcel = async () => {
    setExportingConsolidado(true);
    try {
      const data = await fetchAllModulesData();
      const sheets = [];

      // 1. Adultos
      if (data.adultos[0]) {
        const ad = data.adultos[0];
        const tot = Number(ad.total) || 0;
        const vac = Number(ad.vacunados) || 0;
        sheets.push({
          sheetName: '1. Inmunización Adultos',
          data: [{
            'Población Evaluada (+9 años)': tot,
            'Adultos Vacunados': vac,
            'Sin Esquema Completo': Math.max(0, tot - vac),
            'Cobertura (%)': `${tot > 0 ? ((vac / tot) * 100).toFixed(2) : 0}%`
          }]
        });
      }

      // 2. Animales
      if (data.animales[0]) {
        const an = data.animales[0];
        const tot = Number(an.total) || 0;
        const vac = Number(an.vacunados) || 0;
        sheets.push({
          sheetName: '2. Mascotas Vacunadas',
          data: [{
            'Total Mascotas Censadas': tot,
            'Mascotas con Vacuna Antirrábica': vac,
            'Sin Vacuna': Math.max(0, tot - vac),
            'Cobertura (%)': `${tot > 0 ? ((vac / tot) * 100).toFixed(2) : 0}%`
          }]
        });
      }

      // 3. Pediatría
      if (data.pediatria[0]) {
        const ped = data.pediatria[0];
        const tot = Number(ped.total) || 0;
        const vac = Number(ped.vacunados) || 0;
        sheets.push({
          sheetName: '3. Vacunación Infantil',
          data: [{
            'Población Pediátrica (0-9 años)': tot,
            'Niños Esquema Completo': vac,
            'Esquema Incompleto': Math.max(0, tot - vac),
            'Cobertura (%)': `${tot > 0 ? ((vac / tot) * 100).toFixed(2) : 0}%`
          }]
        });
      }

      // 4. Hábitos
      if (data.habitos.length > 0) {
        sheets.push({
          sheetName: '4. Hábitos Alimenticios',
          data: data.habitos.map(h => ({
            'Entidad Federativa': h.estado || 'Sin estado',
            'Comidas Promedio Diarias': Number(h.promedio_comidas) || 0
          }))
        });
      }

      // 5. Mortalidad
      if (data.mortalidad.length > 0) {
        sheets.push({
          sheetName: '5. Mortalidad por Estado',
          data: data.mortalidad.map(m => ({
            'Entidad Federativa': m.estado || 'Sin estado',
            'Defunciones Totales': Number(m.fallecidos) || 0
          }))
        });
      }

      // 6. Necesidades Sentidas
      if (data.necesidades[0]) {
        const n = data.necesidades[0];
        sheets.push({
          sheetName: '6. Diagnóstico Comunitario',
          data: [
            { 'Problemática': 'Pobreza', 'Casos': Number(n.pobreza) || 0 },
            { 'Problemática': 'Vandalismo', 'Casos': Number(n.vandalismo) || 0 },
            { 'Problemática': 'Violencia', 'Casos': Number(n.violencia) || 0 },
            { 'Problemática': 'Falta de Valores', 'Casos': Number(n.faltaValores) || 0 },
            { 'Problemática': 'Adicciones', 'Casos': Number(n.adicciones) || 0 },
            { 'Problemática': 'Servicios Públicos Inadecuados', 'Casos': Number(n.serviciosPublicos) || 0 }
          ]
        });
      }

      // 7. Servicios Básicos
      if (data.servicios.length > 0) {
        sheets.push({
          sheetName: '7. Servicios y Pobreza',
          data: data.servicios.map(s => ({
            'Fuente de Agua': s.FuenteAgua || 'No especificada',
            'Tipo de Combustible': s.TipoCombustible || 'No especificado',
            'Manejo de Desechos': s.ManejoDesechos || 'No especificado',
            'Casos de Pobreza': Number(s.CasosPobreza) || 0
          }))
        });
      }

      // 8. IMC
      if (data.imc.length > 0) {
        sheets.push({
          sheetName: '8. Somatometría IMC',
          data: data.imc.map(i => ({
            'Entidad Federativa': i.estado || 'Sin estado',
            'IMC Promedio': Number(i.imc_promedio) || 0
          }))
        });
      }

      exportToExcel({
        filename: `Reporte_Consolidado_Salud_Comunitaria_${new Date().toISOString().slice(0, 10)}`,
        sheets: sheets.length > 0 ? sheets : [{ sheetName: 'General', data: [{ Info: 'Sin registros' }] }]
      });
    } catch (err) {
      console.error(err);
    } finally {
      setExportingConsolidado(false);
    }
  };

  const handleExportConsolidadoPDF = async () => {
    setExportingConsolidado(true);
    try {
      const data = await fetchAllModulesData();

      // Métricas clave
      const totalAdultos = data.adultos[0] ? Number(data.adultos[0].total) || 0 : 0;
      const vacAdultos = data.adultos[0] ? Number(data.adultos[0].vacunados) || 0 : 0;
      const pctAdultos = totalAdultos > 0 ? ((vacAdultos / totalAdultos) * 100).toFixed(1) + '%' : '0%';

      const totalNinos = data.pediatria[0] ? Number(data.pediatria[0].total) || 0 : 0;
      const vacNinos = data.pediatria[0] ? Number(data.pediatria[0].vacunados) || 0 : 0;
      const pctNinos = totalNinos > 0 ? ((vacNinos / totalNinos) * 100).toFixed(1) + '%' : '0%';

      const totalAnimales = data.animales[0] ? Number(data.animales[0].total) || 0 : 0;
      const vacAnimales = data.animales[0] ? Number(data.animales[0].vacunados) || 0 : 0;
      const pctAnimales = totalAnimales > 0 ? ((vacAnimales / totalAnimales) * 100).toFixed(1) + '%' : '0%';

      const totalDefunciones = data.mortalidad.reduce((a, c) => a + (Number(c.fallecidos) || 0), 0);

      exportToPDF({
        filename: `Reporte_Ejecutivo_Consolidado_${new Date().toISOString().slice(0, 10)}`,
        title: 'Reporte Ejecutivo Integral de Salud Comunitaria',
        subtitle: 'Consolidado oficial de los 8 módulos epidemiológicos y censales',
        summaryCards: [
          { label: 'Vacunación Adultos', value: pctAdultos, note: `${vacAdultos} de ${totalAdultos}` },
          { label: 'Vacunación Pediátrica', value: pctNinos, note: `${vacNinos} de ${totalNinos}` },
          { label: 'Control Zoonótico', value: pctAnimales, note: `${vacAnimales} mascotas vac.` },
          { label: 'Defunciones Reportadas', value: totalDefunciones, note: 'Casos acumulados' }
        ],
        tables: [
          {
            title: '1. Resumen de Inmunización y Vacunación Comunitaria',
            headers: ['Grupo Poblacional', 'Población Evaluada', 'Vacunados con Esquema', 'Cobertura (%)'],
            rows: [
              ['Población Adulta (>9 años)', totalAdultos, vacAdultos, pctAdultos],
              ['Población Infantil (0-9 años)', totalNinos, vacNinos, pctNinos],
              ['Animales y Mascotas (Perros/Gatos)', totalAnimales, vacAnimales, pctAnimales]
            ]
          },
          {
            title: '2. Hábitos Alimenticios e Ingesta Diaria por Estado',
            headers: ['Entidad Federativa', 'Comidas Promedio Diarias', 'Diagnóstico'],
            rows: data.habitos.map(h => [
              h.estado || 'Sin estado',
              Number(h.promedio_comidas || 0).toFixed(2),
              Number(h.promedio_comidas) >= 3 ? 'Adecuada (>= 3 comidas)' : 'Insuficiente (< 3 comidas)'
            ])
          },
          {
            title: '3. Mortalidad Registrada por Estado',
            headers: ['Entidad Federativa', 'Defunciones Registradas', 'Proporción Relativa'],
            rows: data.mortalidad.map(m => [
              m.estado || 'Sin estado',
              Number(m.fallecidos) || 0,
              totalDefunciones > 0 ? ((Number(m.fallecidos) / totalDefunciones) * 100).toFixed(1) + '%' : '0%'
            ])
          },
          {
            title: '4. Índice de Masa Corporal (IMC) Promedio por Estado',
            headers: ['Entidad Federativa', 'IMC Promedio (kg/m²)', 'Clasificación OMS'],
            rows: data.imc.map(i => {
              const imc = Number(i.imc_promedio) || 0;
              const diag = imc < 18.5 ? 'Bajo Peso' : imc < 25 ? 'Normal' : imc < 30 ? 'Sobrepeso' : 'Obesidad';
              return [i.estado || 'Sin estado', imc.toFixed(1), diag];
            })
          }
        ]
      });
    } catch (err) {
      console.error(err);
    } finally {
      setExportingConsolidado(false);
    }
  };

  const modules = [
    {
      id: 'adultos',
      title: 'Adultos Vacunados',
      desc: 'Cobertura del esquema de vacunación en población adulta (+9 años)',
      icon: ShieldCheck,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      badge: 'Inmunización'
    },
    {
      id: 'animales',
      title: 'Animales y Mascotas',
      desc: 'Porcentaje de animales domésticos vacunados contra rabia',
      icon: Dog,
      color: 'bg-sky-50 text-sky-700 border-sky-200',
      badge: 'Zoonosis'
    },
    {
      id: 'pediatria',
      title: 'Pediatría',
      desc: 'Esquema completo de vacunación en niños de 0 a 9 años',
      icon: Baby,
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      badge: 'Salud Infantil'
    },
    {
      id: 'habitos',
      title: 'Hábitos Alimenticios',
      desc: 'Promedio de comidas al día por entidad federativa',
      icon: Utensils,
      color: 'bg-amber-50 text-amber-700 border-amber-200',
      badge: 'Nutrición'
    },
    {
      id: 'mortalidad',
      title: 'Mortalidad',
      desc: 'Edad promedio al fallecer, volumen por estado y causas de defunción',
      icon: Skull,
      color: 'bg-rose-50 text-rose-700 border-rose-200',
      badge: 'Epidemiología'
    },
    {
      id: 'morbilidad',
      title: 'Morbilidad y Necesidades',
      desc: 'Necesidades comunitarias sentidas y patologías vinculadas a pobreza',
      icon: Activity,
      color: 'bg-purple-50 text-purple-700 border-purple-200',
      badge: 'Diagnóstico Social'
    },
    {
      id: 'servicios',
      title: 'Servicios Básicos',
      desc: 'Relación entre carencia de agua, drenaje, combustible y pobreza',
      icon: Droplets,
      color: 'bg-blue-50 text-blue-700 border-blue-200',
      badge: 'Saneamiento'
    },
    {
      id: 'familiares',
      title: 'Familiares e IMC',
      desc: 'Promedio de IMC por estado y prevalencia de enfermedades crónicas',
      icon: Users,
      color: 'bg-teal-50 text-teal-700 border-teal-200',
      badge: 'Somatometría'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Selector de pestañas horizontal rápido cuando un módulo está activo */}
      {selectedModule && (
        <div className="bg-white rounded-2xl border border-sky-100 p-2 shadow-sm overflow-x-auto">
          <div className="flex items-center space-x-1 min-w-max">
            <button
              onClick={() => setSelectedModule(null)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl text-slate-600 hover:bg-slate-100 transition"
            >
              <BarChart3 className="w-4 h-4 text-[#74a1a8]" />
              Todos los Módulos
            </button>
            <div className="h-5 w-px bg-slate-200 mx-1" />
            {modules.map((m) => {
              const Icon = m.icon;
              const isSelected = selectedModule === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedModule(m.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl transition ${
                    isSelected
                      ? 'bg-[#1a3b5d] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-sky-50 hover:text-[#1a3b5d]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {m.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Vista Detallada de Módulo Seleccionado */}
      {selectedModule === 'adultos' && <AdultosVacunados onBack={() => setSelectedModule(null)} />}
      {selectedModule === 'animales' && <AnimalesVacunados onBack={() => setSelectedModule(null)} />}
      {selectedModule === 'pediatria' && <PediatriaReport onBack={() => setSelectedModule(null)} />}
      {selectedModule === 'habitos' && <HabitosReport onBack={() => setSelectedModule(null)} />}
      {selectedModule === 'mortalidad' && <MortalidadReport onBack={() => setSelectedModule(null)} />}
      {selectedModule === 'morbilidad' && <MorbilidadReport onBack={() => setSelectedModule(null)} />}
      {selectedModule === 'servicios' && <ServiciosReport onBack={() => setSelectedModule(null)} />}
      {selectedModule === 'familiares' && <FamiliaresReport onBack={() => setSelectedModule(null)} />}

      {/* Vista de Catálogo Principal si no hay módulo seleccionado */}
      {!selectedModule && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-sky-100 p-8 shadow-sm text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-[#d8f1fc]/50 to-transparent rounded-full pointer-events-none -mr-20 -mt-20"></div>
            
            <div className="max-w-2xl mx-auto space-y-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-sky-100 text-[#085a8d]">
                Inteligencia Sanitaria y Epidemiológica
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1a3b5d]">
                Consultas Avanzadas y Reportes
              </h1>
              <p className="text-slate-600 text-sm sm:text-base">
                Seleccione el módulo de análisis para consultar tabulaciones cruzadas, coberturas de inmunización, somatometría y determinantes sociales en la comunidad.
              </p>

              {/* Botones de Descarga Consolidada */}
              <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Exportación Integral:
                </span>
                <ExportButtons
                  onExportExcel={handleExportConsolidadoExcel}
                  onExportPDF={handleExportConsolidadoPDF}
                  disabled={exportingConsolidado}
                />
              </div>
            </div>
          </div>

          {/* Rejilla de Módulos */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {modules.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedModule(m.id)}
                  className="bg-white rounded-2xl border border-sky-100 p-6 shadow-sm hover:shadow-md hover:border-sky-300 transition-all duration-200 cursor-pointer flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className={`p-3 rounded-xl border ${m.color} group-hover:scale-110 transition-transform`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {m.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-[#1a3b5d] group-hover:text-[#085a8d] transition-colors">
                        {m.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {m.desc}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#74a1a8] group-hover:text-[#1a3b5d] transition-colors">
                    <span>Abrir Reporte</span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Botón Volver al Menú Principal */}
          {onGoHome && (
            <div className="text-center pt-4">
              <button
                onClick={onGoHome}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#4caf50] hover:bg-[#388e3c] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all"
              >
                <Home className="w-4 h-4" />
                Volver al Menú Principal
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
