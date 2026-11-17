import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import '../../utils/chartConfig';
import { Droplets, RefreshCw, AlertCircle, ArrowLeft } from 'lucide-react';
import ExportButtons from '../../components/ExportButtons';
import { exportToExcel, exportToPDF } from '../../utils/exportUtils';

export default function ServiciosReport({ onBack }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/pobreza_servicios');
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

  const labels = data.map(item =>
    `${item.FuenteAgua || 'Agua s/d'} | ${item.TipoCombustible || 'Comb. s/d'} | ${item.ManejoDesechos || 'Desecho s/d'}`
  );
  const casosPobreza = data.map(item => Number(item.CasosPobreza) || 0);

  const chartData = {
    labels: labels.map(l => l.split(' | ')),
    datasets: [
      {
        label: 'Casos de Pobreza Asociados',
        data: casosPobreza,
        backgroundColor: 'rgba(54, 162, 235, 0.75)',
        borderColor: '#1a3b5d',
        borderWidth: 1.5,
        borderRadius: 6
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { font: { weight: 'bold' } } }
    },
    scales: {
      y: { beginAtZero: true, title: { display: true, text: 'Casos de Pobreza' } },
      x: { ticks: { autoSkip: false, maxRotation: 45, minRotation: 0 } }
    }
  };

  const totalCasosPobreza = casosPobreza.reduce((acc, curr) => acc + curr, 0);

  const handleExportExcel = () => {
    exportToExcel({
      filename: `Reporte_Servicios_Basicos_Pobreza_${new Date().toISOString().slice(0, 10)}`,
      sheets: [
        {
          sheetName: 'Servicios y Pobreza',
          data: data.map(item => ({
            'Fuente de Agua': item.FuenteAgua || 'No especificada',
            'Tipo de Combustible': item.TipoCombustible || 'No especificado',
            'Manejo de Desechos / Excretas': item.ManejoDesechos || 'No especificado',
            'Casos de Pobreza Asociados': Number(item.CasosPobreza) || 0
          }))
        }
      ]
    });
  };

  const handleExportPDF = () => {
    exportToPDF({
      filename: `Reporte_Servicios_Basicos_Pobreza_${new Date().toISOString().slice(0, 10)}`,
      title: 'Saneamiento Básico y Relación con Pobreza',
      subtitle: 'Impacto de la carencia de agua potable, tipo de combustible y desecho en la condición socioeconómica',
      summaryCards: [
        { label: 'Combinaciones Evaluadas', value: data.length, note: 'Patrones sanitarios' },
        { label: 'Casos en Pobreza', value: totalCasosPobreza, note: 'Hogares vulnerables' }
      ],
      tables: [
        {
          title: 'Correlación de Infraestructura Sanitaria y Casos de Pobreza',
          headers: ['Fuente de Agua', 'Tipo de Combustible', 'Manejo de Desechos', 'Casos de Pobreza'],
          rows: data.map(item => [
            item.FuenteAgua || 'No especificada',
            item.TipoCombustible || 'No especificado',
            item.ManejoDesechos || 'No especificado',
            Number(item.CasosPobreza) || 0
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
              <Droplets className="w-7 h-7 text-[#74a1a8]" />
              Saneamiento Básico y Relación con Pobreza
            </h2>
            <p className="text-sm text-slate-500">
              Impacto de la carencia de agua potable, tipo de combustible y desecho de excretas en condiciones de pobreza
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
          <p className="text-sm font-medium text-slate-600">Calculando correlación de servicios básicos...</p>
        </div>
      )}

      {error && !loading && (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-800">
          <AlertCircle className="w-6 h-6 flex-shrink-0 text-rose-600" />
          <div>
            <h4 className="font-semibold text-sm">Error al cargar servicios básicos</h4>
            <p className="text-xs text-rose-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
            <h3 className="text-base font-bold text-[#1a3b5d] mb-1">
              Incidencia de Pobreza según Combinación de Servicios Básicos
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Identificación de rezago en infraestructura sanitaria comunitaria
            </p>
            <div className="h-80 w-full">
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
            <h3 className="text-base font-bold text-[#1a3b5d] mb-1">
              Matriz Tabular: Carencias de Servicios e Índice de Pobreza
            </h3>
            <p className="text-xs text-slate-500 mb-4">Registros cruzados</p>
            <div className="overflow-x-auto max-h-80 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#4caf50] text-white text-xs uppercase font-bold sticky top-0">
                    <th className="py-2.5 px-3 rounded-l-lg">Fuente de Agua</th>
                    <th className="py-2.5 px-3">Tipo de Combustible</th>
                    <th className="py-2.5 px-3">Manejo de Desechos</th>
                    <th className="py-2.5 px-3 rounded-r-lg text-center">Casos de Pobreza</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {data.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="py-6 text-center text-slate-400">
                        No hay registros cruzados disponibles
                      </td>
                    </tr>
                  ) : (
                    data.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="py-2.5 px-3 font-semibold text-slate-700">{item.FuenteAgua}</td>
                        <td className="py-2.5 px-3 text-slate-600">{item.TipoCombustible}</td>
                        <td className="py-2.5 px-3 text-slate-600">{item.ManejoDesechos}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-amber-700 bg-amber-50/50">
                          {item.CasosPobreza}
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
