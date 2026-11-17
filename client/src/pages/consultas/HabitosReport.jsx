import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import '../../utils/chartConfig';
import { Utensils, RefreshCw, AlertCircle, ArrowLeft } from 'lucide-react';
import ExportButtons from '../../components/ExportButtons';
import { exportToExcel, exportToPDF } from '../../utils/exportUtils';

export default function HabitosReport({ onBack }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/promedio-comidas');
      if (!res.ok) throw new Error('Error al consultar el servidor');
      const json = await res.json();
      setData(Array.isArray(json) ? json : []);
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

  const estados = data.map(item => item.estado || 'Sin estado');
  const promedios = data.map(item => Number(item.promedio_comidas) || 0);

  const chartData = {
    labels: estados,
    datasets: [
      {
        label: 'Promedio de Comidas al Día',
        data: promedios,
        backgroundColor: 'rgba(116, 161, 168, 0.75)',
        borderColor: '#1a3b5d',
        borderWidth: 2,
        borderRadius: 8
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { font: { family: 'inherit', size: 13, weight: 'bold' }, color: '#1a3b5d' }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 6,
        title: { display: true, text: 'Comidas promedio diarias', font: { weight: 'bold' } },
        grid: { color: 'rgba(0,0,0,0.04)' }
      },
      x: {
        grid: { display: false }
      }
    }
  };

  const promediosValidos = promedios.filter(p => p > 0);
  const mediaNacional = promediosValidos.length > 0 
    ? (promediosValidos.reduce((a, b) => a + b, 0) / promediosValidos.length).toFixed(2)
    : '0.00';

  const handleExportExcel = () => {
    exportToExcel({
      filename: `Reporte_Habitos_Alimenticios_${new Date().toISOString().slice(0, 10)}`,
      sheets: [
        {
          sheetName: 'Hábitos por Estado',
          data: data.map(item => ({
            'Entidad Federativa / Estado': item.estado || 'Sin estado',
            'Promedio de Comidas Diarias': Number(item.promedio_comidas) || 0,
            'Evaluación Nutricional': Number(item.promedio_comidas) >= 3 ? 'Adecuada (>= 3 comidas)' : 'Insuficiente (< 3 comidas)'
          }))
        }
      ]
    });
  };

  const handleExportPDF = () => {
    exportToPDF({
      filename: `Reporte_Habitos_Alimenticios_${new Date().toISOString().slice(0, 10)}`,
      title: 'Hábitos Nutricionales: Frecuencia de Ingesta Diaria',
      subtitle: 'Promedio de comidas al día reportadas por familias agrupadas por entidad federativa',
      summaryCards: [
        { label: 'Estados Monitoreados', value: data.length, note: 'Cobertura geográfica' },
        { label: 'Media General', value: `${mediaNacional} comidas/día`, note: 'Promedio estimado' },
        { label: 'Estándar Recomendado', value: '3 a 5 comidas', note: 'Guía nutricional' }
      ],
      tables: [
        {
          title: 'Promedio de Comidas por Entidad Federativa',
          headers: ['Entidad Federativa', 'Comidas Promedio al Día', 'Condición Nutricional'],
          rows: data.map(item => [
            item.estado || 'Sin especificar',
            Number(item.promedio_comidas || 0).toFixed(2),
            Number(item.promedio_comidas) >= 3 ? 'Adecuada (>= 3 comidas)' : 'Baja Ingesta (< 3 comidas)'
          ])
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
              <Utensils className="w-7 h-7 text-[#74a1a8]" />
              Hábitos Alimenticios: Frecuencia de Ingesta Diaria
            </h2>
            <p className="text-sm text-slate-500">
              Promedio de comidas al día reportadas por familias agrupadas geográficamente por estado
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons
            onExportExcel={handleExportExcel}
            onExportPDF={handleExportPDF}
            disabled={loading || data.length === 0}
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
          <p className="text-sm font-medium text-slate-600">Calculando promedios de hábitos nutricionales...</p>
        </div>
      )}

      {error && !loading && (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-800">
          <AlertCircle className="w-6 h-6 flex-shrink-0 text-rose-600" />
          <div>
            <h4 className="font-semibold text-sm">Error al cargar datos nutricionales</h4>
            <p className="text-xs text-rose-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
            <h3 className="text-base font-bold text-[#1a3b5d] mb-1">
              Promedio de Comidas al Día por Entidad Federativa
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Comparativa regional del número de tiempos de comida principales y complementarias
            </p>
            <div className="h-80 w-full">
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>

          <div className="lg:col-span-1 bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
            <h3 className="text-base font-bold text-[#1a3b5d] mb-1">Datos Consolidados</h3>
            <p className="text-xs text-slate-500 mb-4">Tabla de frecuencias alimentarias</p>
            <div className="overflow-x-auto max-h-80 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#4caf50] text-white text-xs uppercase font-bold sticky top-0">
                    <th className="py-2.5 px-3 rounded-l-lg">Estado</th>
                    <th className="py-2.5 px-3 rounded-r-lg text-center">Comidas Promedio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {data.length === 0 ? (
                    <tr>
                      <td colSpan="2" className="py-4 text-center text-slate-400">
                        No hay registros disponibles
                      </td>
                    </tr>
                  ) : (
                    data.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="py-2.5 px-3 font-medium text-slate-700">{item.estado}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-[#1a3b5d]">
                          {Number(item.promedio_comidas).toFixed(2)}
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
