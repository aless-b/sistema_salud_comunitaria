import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import '../../utils/chartConfig';
import { Users, RefreshCw, AlertCircle, ArrowLeft } from 'lucide-react';
import ExportButtons from '../../components/ExportButtons';
import { exportToExcel, exportToPDF } from '../../utils/exportUtils';

export default function FamiliaresReport({ onBack }) {
  const [imcData, setImcData] = useState([]);
  const [enfermedadesData, setEnfermedadesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resImc, resEnf] = await Promise.all([
        fetch('/imc_promedio').then(r => r.json()),
        fetch('/enfermedades').then(r => r.json())
      ]);

      setImcData(Array.isArray(resImc) ? resImc : []);
      setEnfermedadesData(Array.isArray(resEnf) ? resEnf : []);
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

  // Gráfica 1: IMC Promedio por estado
  const chartImcData = {
    labels: imcData.map(d => d.estado || 'Sin estado'),
    datasets: [
      {
        label: 'Índice de Masa Corporal (IMC Promedio)',
        data: imcData.map(d => Number(d.imc_promedio) || 0),
        backgroundColor: 'rgba(75, 192, 192, 0.75)',
        borderColor: '#0f766e',
        borderWidth: 1.5,
        borderRadius: 6
      }
    ]
  };

  // Gráfica 2: Enfermedades por Grupo de Edad-Sexo
  const grupos = enfermedadesData.map(d => d.grupo_edad_sexo || 'Sin grupo');

  const chartEnfermedadesData = {
    labels: grupos,
    datasets: [
      {
        label: 'VPH',
        data: enfermedadesData.map(d => Number(d.casos_vph) || 0),
        backgroundColor: 'rgba(75, 192, 192, 0.75)',
        borderColor: '#0f766e',
        borderWidth: 1
      },
      {
        label: 'Cáncer de Mama',
        data: enfermedadesData.map(d => Number(d.casos_cancer_mama) || 0),
        backgroundColor: 'rgba(255, 99, 132, 0.75)',
        borderColor: '#be123c',
        borderWidth: 1
      },
      {
        label: 'Cáncer de Próstata',
        data: enfermedadesData.map(d => Number(d.casos_cancer_prostata) || 0),
        backgroundColor: 'rgba(54, 162, 235, 0.75)',
        borderColor: '#1d4ed8',
        borderWidth: 1
      },
      {
        label: 'Diabetes Mellitus',
        data: enfermedadesData.map(d => Number(d.casos_diabetes_mellitus) || 0),
        backgroundColor: 'rgba(255, 206, 86, 0.75)',
        borderColor: '#b45309',
        borderWidth: 1
      },
      {
        label: 'Hipertensión Arterial',
        data: enfermedadesData.map(d => Number(d.casos_hipertension) || 0),
        backgroundColor: 'rgba(153, 102, 255, 0.75)',
        borderColor: '#6d28d9',
        borderWidth: 1
      }
    ]
  };

  const imcValidos = imcData.filter(d => Number(d.imc_promedio) > 0);
  const imcGlobal = imcValidos.length > 0
    ? (imcValidos.reduce((a, b) => a + Number(b.imc_promedio), 0) / imcValidos.length).toFixed(1)
    : '0';

  const handleExportExcel = () => {
    exportToExcel({
      filename: `Reporte_Somatometria_IMC_${new Date().toISOString().slice(0, 10)}`,
      sheets: [
        {
          sheetName: 'IMC por Estado',
          data: imcData.map(item => ({
            'Entidad Federativa': item.estado || 'Sin estado',
            'IMC Promedio': Number(item.imc_promedio) || 0,
            'Clasificación OMS': Number(item.imc_promedio) < 18.5
              ? 'Bajo Peso (< 18.5)'
              : Number(item.imc_promedio) < 25
              ? 'Normopeso (18.5 - 24.9)'
              : Number(item.imc_promedio) < 30
              ? 'Sobrepeso (25.0 - 29.9)'
              : 'Obesidad (>= 30.0)'
          }))
        },
        {
          sheetName: 'Morbilidad Cronica',
          data: enfermedadesData.map(item => ({
            'Grupo Etario / Demográfico': item.grupo || 'General',
            'Sexo': item.sexo || 'Ambos',
            'Casos Diabetes': Number(item.casos_diabetes) || 0,
            'Casos Hipertensión': Number(item.casos_hipertension) || 0
          }))
        }
      ]
    });
  };

  const handleExportPDF = () => {
    exportToPDF({
      filename: `Reporte_Somatometria_IMC_${new Date().toISOString().slice(0, 10)}`,
      title: 'Perfil Somatométrico y Patológico Familiar',
      subtitle: 'Evaluación del estado nutricional (IMC) y morbilidad crónica agrupada por edad y sexo',
      summaryCards: [
        { label: 'Estados Evaluados', value: imcData.length, note: 'Cobertura geográfica' },
        { label: 'IMC Promedio Global', value: `${imcGlobal} kg/m²`, note: 'Media poblacional' },
        { label: 'Rango Normal OMS', value: '18.5 - 24.9', note: 'Estándar somatométrico' }
      ],
      tables: [
        {
          title: 'Índice de Masa Corporal (IMC) Promedio por Estado',
          headers: ['Entidad Federativa', 'IMC Promedio', 'Diagnóstico Somatométrico (OMS)'],
          rows: imcData.map(item => {
            const imc = Number(item.imc_promedio) || 0;
            const diag = imc < 18.5 ? 'Bajo Peso' : imc < 25 ? 'Peso Normal' : imc < 30 ? 'Sobrepeso' : 'Obesidad';
            return [item.estado || 'Sin estado', imc.toFixed(1), diag];
          })
        },
        {
          title: 'Casos de Enfermedades Crónicas por Grupo',
          headers: ['Grupo de Edad / Población', 'Sexo', 'Casos Diabetes', 'Casos Hipertensión'],
          rows: enfermedadesData.map(item => [
            item.grupo || 'Población general',
            item.sexo || 'Ambos sexos',
            Number(item.casos_diabetes) || 0,
            Number(item.casos_hipertension) || 0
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
              <Users className="w-7 h-7 text-[#74a1a8]" />
              Perfil Somatométrico y Patológico Familiar
            </h2>
            <p className="text-sm text-slate-500">
              Evaluación del estado nutricional (IMC) y morbilidad crónica agrupada por edad y sexo
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons
            onExportExcel={handleExportExcel}
            onExportPDF={handleExportPDF}
            disabled={loading || (imcData.length === 0 && enfermedadesData.length === 0)}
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
          <p className="text-sm font-medium text-slate-600">Calculando perfiles familiares y de salud...</p>
        </div>
      )}

      {error && !loading && (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-800">
          <AlertCircle className="w-6 h-6 flex-shrink-0 text-rose-600" />
          <div>
            <h4 className="font-semibold text-sm">Error al cargar datos familiares</h4>
            <p className="text-xs text-rose-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-6">
          {/* Bloque 1: IMC Promedio por Estado */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
              <h3 className="text-base font-bold text-[#1a3b5d] mb-1">
                Índice de Masa Corporal (IMC) Promedio por Estado
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Detección oportuna de sobrepeso y obesidad poblacional (Norma Oficial Mexicana)
              </p>
              <div className="h-72 w-full">
                <Bar
                  data={chartImcData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      y: { beginAtZero: true, max: 40, title: { display: true, text: 'IMC (kg/m²)' } }
                    }
                  }}
                />
              </div>
            </div>

            <div className="lg:col-span-1 bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
              <h3 className="text-base font-bold text-[#1a3b5d] mb-1">Tabla de IMC</h3>
              <p className="text-xs text-slate-500 mb-4">Promedios por estado</p>
              <div className="overflow-x-auto max-h-72 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#4caf50] text-white text-xs uppercase font-bold sticky top-0">
                      <th className="py-2.5 px-3 rounded-l-lg">Estado</th>
                      <th className="py-2.5 px-3 rounded-r-lg text-center">IMC Promedio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {imcData.length === 0 ? (
                      <tr>
                        <td colSpan="2" className="py-4 text-center text-slate-400">Sin datos</td>
                      </tr>
                    ) : (
                      imcData.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition">
                          <td className="py-2.5 px-3 font-medium text-slate-700">{item.estado}</td>
                          <td className="py-2.5 px-3 text-center font-bold text-teal-800">
                            {Number(item.imc_promedio).toFixed(2)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Bloque 2: Enfermedades Crónicas por Grupo de Edad-Sexo */}
          <div className="bg-white rounded-2xl border border-sky-100 p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#1a3b5d] mb-1">
                Principales Enfermedades Crónicas por Grupo Etario y Sexo
              </h3>
              <p className="text-xs text-slate-500">
                Frecuencia de VPH, Cáncer de Mama, Cáncer de Próstata, Diabetes Mellitus e Hipertensión
              </p>
            </div>

            <div className="h-80 w-full">
              <Bar
                data={chartEnfermedadesData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    y: { beginAtZero: true, title: { display: true, text: 'Número de Casos Positivos' } },
                    x: { ticks: { autoSkip: false, maxRotation: 30, minRotation: 0 } }
                  }
                }}
              />
            </div>

            <div className="overflow-x-auto max-h-80 overflow-y-auto mt-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#1a3b5d] text-white text-xs uppercase font-bold sticky top-0">
                    <th className="py-2.5 px-3 rounded-l-lg">Grupo Edad-Sexo</th>
                    <th className="py-2.5 px-3 text-center">VPH</th>
                    <th className="py-2.5 px-3 text-center">Cáncer Mama</th>
                    <th className="py-2.5 px-3 text-center">Cáncer Próstata</th>
                    <th className="py-2.5 px-3 text-center">Diabetes Mellitus</th>
                    <th className="py-2.5 px-3 rounded-r-lg text-center">Hipertensión</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {enfermedadesData.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-6 text-center text-slate-400">
                        No hay diagnósticos registrados
                      </td>
                    </tr>
                  ) : (
                    enfermedadesData.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{item.grupo_edad_sexo}</td>
                        <td className="py-2.5 px-3 text-center text-teal-700 font-medium">{item.casos_vph}</td>
                        <td className="py-2.5 px-3 text-center text-rose-700 font-medium">{item.casos_cancer_mama}</td>
                        <td className="py-2.5 px-3 text-center text-blue-700 font-medium">{item.casos_cancer_prostata}</td>
                        <td className="py-2.5 px-3 text-center text-amber-700 font-medium">{item.casos_diabetes_mellitus}</td>
                        <td className="py-2.5 px-3 text-center text-purple-700 font-medium">{item.casos_hipertension}</td>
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
