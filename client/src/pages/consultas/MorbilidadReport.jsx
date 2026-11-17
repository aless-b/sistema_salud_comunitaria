import React, { useEffect, useState } from 'react';
import { Pie, Bar } from 'react-chartjs-2';
import '../../utils/chartConfig';
import { Activity, RefreshCw, AlertCircle, ArrowLeft } from 'lucide-react';
import ExportButtons from '../../components/ExportButtons';
import { exportToExcel, exportToPDF } from '../../utils/exportUtils';

export default function MorbilidadReport({ onBack }) {
  const [necesidadesData, setNecesidadesData] = useState([]);
  const [pobrezaEnfermedadData, setPobrezaEnfermedadData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resNec, resPobEnf] = await Promise.all([
        fetch('/necesidades').then(r => r.json()),
        fetch('/pobreza_enfermedad').then(r => r.json())
      ]);

      if (Array.isArray(resNec) && resNec[0]) {
        const item = resNec[0];
        setNecesidadesData([
          { nombre: 'Pobreza', cantidad: Number(item.pobreza) || 0, color: 'rgba(255, 99, 132, 0.85)' },
          { nombre: 'Vandalismo', cantidad: Number(item.vandalismo) || 0, color: 'rgba(54, 162, 235, 0.85)' },
          { nombre: 'Violencia', cantidad: Number(item.violencia) || 0, color: 'rgba(255, 206, 86, 0.85)' },
          { nombre: 'Falta de Valores', cantidad: Number(item.faltaValores) || 0, color: 'rgba(75, 192, 192, 0.85)' },
          { nombre: 'Adicciones', cantidad: Number(item.adicciones) || 0, color: 'rgba(153, 102, 255, 0.85)' },
          { nombre: 'Servicios Públicos', cantidad: Number(item.serviciosPublicos) || 0, color: 'rgba(255, 159, 64, 0.85)' },
        ]);
      } else {
        setNecesidadesData([]);
      }

      setPobrezaEnfermedadData(Array.isArray(resPobEnf) ? resPobEnf : []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Gráfica de pastel de necesidades comunitarias
  const chartPieData = {
    labels: necesidadesData.map(n => n.nombre),
    datasets: [
      {
        data: necesidadesData.map(n => n.cantidad),
        backgroundColor: necesidadesData.map(n => n.color),
        borderColor: '#ffffff',
        borderWidth: 2
      }
    ]
  };

  // Gráfica de barras de Pobreza y Enfermedad
  const causasLabels = pobrezaEnfermedadData.map(d =>
    d.CausaEnfermedad && d.CausaEnfermedad.length > 25
      ? d.CausaEnfermedad.slice(0, 22) + '...'
      : d.CausaEnfermedad || 'Sin causa'
  );

  const chartBarData = {
    labels: causasLabels,
    datasets: [
      {
        label: 'Casos Vinculados con Pobreza',
        data: pobrezaEnfermedadData.map(d => Number(d.CasosRelacionadosConPobreza) || 0),
        backgroundColor: 'rgba(255, 99, 132, 0.75)',
        borderColor: '#e11d48',
        borderWidth: 1.5,
        borderRadius: 4
      },
      {
        label: 'Total de Casos Diagnosticados',
        data: pobrezaEnfermedadData.map(d => Number(d.CasosEnfermedad) || 0),
        backgroundColor: 'rgba(54, 162, 235, 0.75)',
        borderColor: '#0284c7',
        borderWidth: 1.5,
        borderRadius: 4
      }
    ]
  };

  const totalNecesidades = necesidadesData.reduce((acc, curr) => acc + curr.cantidad, 0);

  const handleExportExcel = () => {
    exportToExcel({
      filename: `Reporte_Morbilidad_Necesidades_${new Date().toISOString().slice(0, 10)}`,
      sheets: [
        {
          sheetName: 'Necesidades Comunitarias',
          data: necesidadesData.map(item => ({
            'Problemática / Necesidad Sentida': item.nombre,
            'Hogares que la Reportan': item.cantidad,
            'Porcentaje': totalNecesidades > 0 ? ((item.cantidad / totalNecesidades) * 100).toFixed(1) + '%' : '0%'
          }))
        },
        {
          sheetName: 'Morbilidad y Pobreza',
          data: pobrezaEnfermedadData.map(item => ({
            'Causa / Enfermedad': item.CausaEnfermedad || 'Sin causa',
            'Casos Diagnosticados': Number(item.CasosEnfermedad) || 0,
            'Casos Vinculados con Pobreza': Number(item.CasosRelacionadosConPobreza) || 0,
            'Proporción Pobreza': Number(item.CasosEnfermedad) > 0
              ? ((Number(item.CasosRelacionadosConPobreza) / Number(item.CasosEnfermedad)) * 100).toFixed(1) + '%'
              : '0%'
          }))
        }
      ]
    });
  };

  const handleExportPDF = () => {
    exportToPDF({
      filename: `Reporte_Morbilidad_Necesidades_${new Date().toISOString().slice(0, 10)}`,
      title: 'Morbilidad y Diagnóstico de Necesidades Comunitarias',
      subtitle: 'Correlación de determinantes sociales (pobreza, servicios, adicciones) con patologías prevalentes',
      summaryCards: [
        { label: 'Hogares en Diagnóstico', value: totalNecesidades, note: 'Menciones de problemáticas' },
        { label: 'Patologías Evaluadas', value: pobrezaEnfermedadData.length, note: 'Cuadros clínicos' }
      ],
      tables: [
        {
          title: 'Necesidades Sentidas por la Comunidad',
          headers: ['Problemática / Determinante', 'Frecuencia Reportada', 'Porcentaje (%)'],
          rows: necesidadesData.map(item => [
            item.nombre,
            item.cantidad,
            totalNecesidades > 0 ? ((item.cantidad / totalNecesidades) * 100).toFixed(1) + '%' : '0%'
          ])
        },
        {
          title: 'Relación entre Enfermedad y Condición de Pobreza',
          headers: ['Enfermedad Diagnosticada', 'Total Casos', 'Casos en Pobreza', '% en Pobreza'],
          rows: pobrezaEnfermedadData.map(item => {
            const total = Number(item.CasosEnfermedad) || 0;
            const pob = Number(item.CasosRelacionadosConPobreza) || 0;
            const pct = total > 0 ? ((pob / total) * 100).toFixed(1) + '%' : '0%';
            return [item.CausaEnfermedad || 'Sin causa', total, pob, pct];
          })
        }
      ]
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-sky-200/80 gap-3">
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
              <Activity className="w-7 h-7 text-[#74a1a8]" />
              Morbilidad y Diagnóstico de Necesidades Comunitarias
            </h2>
            <p className="text-sm text-slate-500">
              Correlación de determinantes sociales (pobreza, adicciones, violencia) con patologías prevalentes
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons
            onExportExcel={handleExportExcel}
            onExportPDF={handleExportPDF}
            disabled={loading || (necesidadesData.length === 0 && pobrezaEnfermedadData.length === 0)}
          />
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-white text-[#1a3b5d] border border-sky-200 rounded-xl hover:bg-sky-50 text-sm font-semibold shadow-sm transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Actualizar Datos
          </button>
        </div>
      </div>

      {loading && (
        <div className="p-12 text-center bg-white rounded-2xl border border-sky-100 shadow-sm">
          <div className="w-10 h-10 border-4 border-[#74a1a8] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm font-medium text-slate-600">Calculando indicadores de morbilidad...</p>
        </div>
      )}

      {error && !loading && (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-800">
          <AlertCircle className="w-6 h-6 flex-shrink-0 text-rose-600" />
          <div>
            <h4 className="font-semibold text-sm">Error al cargar datos de morbilidad</h4>
            <p className="text-xs text-rose-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-6">
          {/* Bloque 1: Necesidades Comunitarias Sentidas */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
              <h3 className="text-base font-bold text-[#1a3b5d] mb-1">
                Necesidades Comunitarias Sentidas
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Frecuencia de problemáticas sociales reportadas por las familias
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#4caf50] text-white text-xs uppercase font-bold">
                      <th className="py-2.5 px-3 rounded-l-lg">Necesidad</th>
                      <th className="py-2.5 px-3 rounded-r-lg text-center">Frecuencia</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {necesidadesData.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="py-2.5 px-3 font-medium text-slate-700 flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          {item.nombre}
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold text-[#1a3b5d]">
                          {item.cantidad}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-2xl border border-sky-100 p-6 shadow-sm flex flex-col items-center justify-center">
              <h3 className="text-base font-bold text-[#1a3b5d] mb-1 self-start">
                Distribución Proporcional de Necesidades
              </h3>
              <p className="text-xs text-slate-500 mb-4 self-start">
                Comportamiento porcentual de los factores de vulnerabilidad
              </p>
              <div className="w-full max-w-sm h-72">
                <Pie
                  data={chartPieData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } }
                  }}
                />
              </div>
            </div>
          </div>

          {/* Bloque 2: Correlación Pobreza vs Causa de Enfermedad */}
          <div className="bg-white rounded-2xl border border-sky-100 p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#1a3b5d] mb-1">
                Correlación: Patología y Estrato de Pobreza
              </h3>
              <p className="text-xs text-slate-500">
                Comparativa de casos totales diagnosticados vs pacientes en condiciones de rezago económico
              </p>
            </div>

            <div className="h-80 w-full">
              <Bar
                data={chartBarData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    y: { beginAtZero: true, title: { display: true, text: 'Número de Casos' } },
                    x: { ticks: { maxRotation: 45, minRotation: 0 } }
                  }
                }}
              />
            </div>

            <div className="overflow-x-auto max-h-72 overflow-y-auto mt-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#1a3b5d] text-white text-xs uppercase font-bold sticky top-0">
                    <th className="py-2.5 px-3 rounded-l-lg">Causa de Enfermedad</th>
                    <th className="py-2.5 px-3 text-center">Casos Totales</th>
                    <th className="py-2.5 px-3 rounded-r-lg text-center">Casos con Pobreza</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {pobrezaEnfermedadData.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="py-4 text-center text-slate-400">
                        No hay datos de morbilidad registrados
                      </td>
                    </tr>
                  ) : (
                    pobrezaEnfermedadData.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="py-2.5 px-3 font-medium text-slate-700">{item.CausaEnfermedad}</td>
                        <td className="py-2.5 px-3 text-center font-semibold text-slate-800">{item.CasosEnfermedad}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-rose-600 bg-rose-50/50">
                          {item.CasosRelacionadosConPobreza}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
