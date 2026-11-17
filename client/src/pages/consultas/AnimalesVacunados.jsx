import React, { useEffect, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import '../../utils/chartConfig';
import { Dog, RefreshCw, AlertCircle, ArrowLeft } from 'lucide-react';
import ExportButtons from '../../components/ExportButtons';
import { exportToExcel, exportToPDF } from '../../utils/exportUtils';

export default function AnimalesVacunados({ onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/animales-vacunados');
      if (!res.ok) throw new Error('Error al consultar el servidor');
      const json = await res.json();
      setData(json);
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

  const vacunados = data && data[0] ? Number(data[0].vacunados) || 0 : 0;
  const total = data && data[0] ? Number(data[0].total) || 0 : 0;
  const noVacunados = Math.max(0, total - vacunados);
  const porcentaje = total > 0 ? ((vacunados / total) * 100).toFixed(2) : '0.00';

  const chartData = {
    labels: ['Animales Vacunados (Esquema Antirrábico)', 'No Vacunados / Sin Registro'],
    datasets: [
      {
        data: [vacunados, noVacunados],
        backgroundColor: ['rgba(76, 175, 80, 0.85)', 'rgba(240, 196, 131, 0.85)'],
        borderColor: ['#388e3c', '#ffb546'],
        borderWidth: 2,
        hoverOffset: 6
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { family: 'inherit', size: 13, weight: '500' },
          color: '#1a3b5d',
          padding: 20
        }
      }
    },
    cutout: '65%'
  };

  const handleExportExcel = () => {
    exportToExcel({
      filename: `Reporte_Vacunacion_Animal_${new Date().toISOString().slice(0, 10)}`,
      sheets: [
        {
          sheetName: 'Mascotas Vacunadas',
          data: [
            {
              'Población Animal Registrada': total,
              'Animales con Vacuna Antirrábica': vacunados,
              'Animales sin Vacuna': noVacunados,
              'Porcentaje de Cobertura': `${porcentaje}%`
            }
          ]
        }
      ]
    });
  };

  const handleExportPDF = () => {
    exportToPDF({
      filename: `Reporte_Vacunacion_Animal_${new Date().toISOString().slice(0, 10)}`,
      title: 'Control Zoonótico: Vacunación de Mascotas',
      subtitle: 'Monitoreo del esquema preventivo antirrábico en perros y gatos censados',
      summaryCards: [
        { label: 'Censo Animal', value: total, note: 'Mascotas en hogares' },
        { label: 'Vacunados', value: vacunados, note: 'Antirrábica activa' },
        { label: 'Sin Vacuna', value: noVacunados, note: 'Riesgo potencial' },
        { label: 'Cobertura', value: `${porcentaje}%`, note: 'Tasa zoonótica' }
      ],
      tables: [
        {
          title: 'Resumen Epidemiológico Zoonótico',
          headers: ['Parámetro de Salud Animal', 'Cantidad Registrada', 'Proporción'],
          rows: [
            ['Animales con Esquema Antirrábico Vigente', vacunados, `${porcentaje}%`],
            ['Animales sin Vacunación / Sin Comprobante', noVacunados, `${(100 - Number(porcentaje)).toFixed(2)}%`],
            ['Total de Perros y Gatos Censados', total, '100.00%']
          ]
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
              <Dog className="w-7 h-7 text-[#74a1a8]" />
              Control Zoonótico: Vacunación de Mascotas
            </h2>
            <p className="text-sm text-slate-500">
              Monitoreo del esquema preventivo antirrábico en animales domésticos
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons
            onExportExcel={handleExportExcel}
            onExportPDF={handleExportPDF}
            disabled={loading || !data}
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
          <p className="text-sm font-medium text-slate-600">Cargando métricas de vacunación animal...</p>
        </div>
      )}

      {error && !loading && (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-800">
          <AlertCircle className="w-6 h-6 flex-shrink-0 text-rose-600" />
          <div>
            <h4 className="font-semibold text-sm">Error al cargar datos zoonóticos</h4>
            <p className="text-xs text-rose-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
              <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold mb-4">
                Indicadores Clave
              </h3>
              
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100">
                  <div className="text-xs text-emerald-800 font-semibold uppercase">Mascotas Vacunadas</div>
                  <div className="text-3xl font-extrabold text-[#1a3b5d] mt-1">{vacunados}</div>
                  <div className="text-xs text-slate-500 mt-1">Con vacuna vigente confirmada</div>
                </div>

                <div className="p-4 rounded-xl bg-sky-50 border border-sky-100">
                  <div className="text-xs text-sky-800 font-semibold uppercase">Total de Hogares con Animales</div>
                  <div className="text-3xl font-extrabold text-[#1a3b5d] mt-1">{total}</div>
                  <div className="text-xs text-slate-500 mt-1">Unidades familiares censadas</div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                  <div className="text-xs text-amber-800 font-semibold uppercase">Tasa de Cobertura Animal</div>
                  <div className="text-3xl font-extrabold text-amber-600 mt-1">{porcentaje}%</div>
                  <div className="text-xs text-slate-500 mt-1">Nivel de prevención contra rabia</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-sky-100 p-6 shadow-sm overflow-hidden">
              <h3 className="text-sm font-bold text-[#1a3b5d] mb-3">Registro Tabular Oficial</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#4caf50] text-white text-xs uppercase font-bold tracking-wider">
                      <th className="py-2.5 px-3 rounded-l-lg text-center">Vacunados</th>
                      <th className="py-2.5 px-3 text-center">Total</th>
                      <th className="py-2.5 px-3 rounded-r-lg text-center">Porcentaje (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    <tr className="hover:bg-slate-50 transition">
                      <td className="py-3 px-3 font-semibold text-center text-slate-800">{vacunados}</td>
                      <td className="py-3 px-3 text-center text-slate-600">{total}</td>
                      <td className="py-3 px-3 font-bold text-center text-emerald-700 bg-emerald-50/50">{porcentaje}%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-sky-100 p-6 shadow-sm flex flex-col items-center justify-center">
            <h3 className="text-base font-bold text-[#1a3b5d] mb-2 self-start">
              Proporción de Vacunación en Animales Domésticos
            </h3>
            <p className="text-xs text-slate-500 mb-6 self-start">
              Estado preventivo para evitar riesgos de zoonosis comunitaria
            </p>

            <div className="relative w-full max-w-sm h-72 sm:h-80">
              <Doughnut data={chartData} options={chartOptions} />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-12">
                <span className="text-xs text-slate-400 font-bold uppercase">Inmunización</span>
                <span className="text-3xl font-black text-[#1a3b5d]">{porcentaje}%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
