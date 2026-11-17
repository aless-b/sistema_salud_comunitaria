import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import '../../utils/chartConfig';
import { Skull, RefreshCw, AlertCircle, ArrowLeft, Search } from 'lucide-react';
import ExportButtons from '../../components/ExportButtons';
import { exportToExcel, exportToPDF } from '../../utils/exportUtils';

export default function MortalidadReport({ onBack }) {
  const [edadPromedioData, setEdadPromedioData] = useState([]);
  const [datosMortalidad, setDatosMortalidad] = useState([]);
  const [listaMortalidad, setListaMortalidad] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resEdades, resFallecidos, resLista] = await Promise.all([
        fetch('/edad-promedio-por-estado').then(r => r.json()),
        fetch('/datos-mortalidad').then(r => r.json()),
        fetch('/obtener-mortalidad').then(r => r.json())
      ]);

      setEdadPromedioData(Array.isArray(resEdades) ? resEdades : []);
      setDatosMortalidad(Array.isArray(resFallecidos) ? resFallecidos : []);
      setListaMortalidad(Array.isArray(resLista) ? resLista : []);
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

  // Gráfica 1: Edad promedio por estado
  const chartEdadesData = {
    labels: edadPromedioData.map(d => d.estado || 'Sin estado'),
    datasets: [
      {
        label: 'Edad Promedio de Fallecimiento (Años)',
        data: edadPromedioData.map(d => Number(d.edad_promedio) || 0),
        backgroundColor: 'rgba(54, 162, 235, 0.75)',
        borderColor: '#1a3b5d',
        borderWidth: 2,
        borderRadius: 6
      }
    ]
  };

  // Gráfica 2: Conteo de fallecidos por estado
  const chartFallecidosData = {
    labels: datosMortalidad.map(d => d.estado || 'Sin estado'),
    datasets: [
      {
        label: 'Número de Personas Fallecidas Registradas',
        data: datosMortalidad.map(d => Number(d.fallecidos) || 0),
        backgroundColor: 'rgba(255, 99, 132, 0.75)',
        borderColor: '#b91c1c',
        borderWidth: 2,
        borderRadius: 6
      }
    ]
  };

  const filteredLista = listaMortalidad.filter(item => {
    const q = searchTerm.toLowerCase();
    return (
      String(item.id || '').toLowerCase().includes(q) ||
      String(item.edadFallecido || '').toLowerCase().includes(q) ||
      String(item.sexoFallecido || '').toLowerCase().includes(q) ||
      String(item.causaFallecido || '').toLowerCase().includes(q)
    );
  });

  const totalDecesos = datosMortalidad.reduce((acc, curr) => acc + (Number(curr.fallecidos) || 0), 0);
  const edadesValidas = edadPromedioData.filter(d => Number(d.edad_promedio) > 0);
  const edadPromedioGlobal = edadesValidas.length > 0
    ? (edadesValidas.reduce((a, b) => a + Number(b.edad_promedio), 0) / edadesValidas.length).toFixed(1)
    : '0';

  const handleExportExcel = () => {
    exportToExcel({
      filename: `Reporte_Mortalidad_${new Date().toISOString().slice(0, 10)}`,
      sheets: [
        {
          sheetName: 'Decesos por Estado',
          data: datosMortalidad.map(item => ({
            'Entidad Federativa': item.estado || 'Sin estado',
            'Total Decesos Registrados': Number(item.fallecidos) || 0
          }))
        },
        {
          sheetName: 'Edad Promedio al Fallecer',
          data: edadPromedioData.map(item => ({
            'Entidad Federativa': item.estado || 'Sin estado',
            'Edad Promedio (Años)': Number(item.edad_promedio) || 0
          }))
        },
        {
          sheetName: 'Listado Detallado de Decesos',
          data: listaMortalidad.map(item => ({
            'ID Registro': item.id,
            'ID Familia': item.id_familia || '—',
            'Edad al Fallecer': item.edadFallecido,
            'Sexo': item.sexoFallecido,
            'Causa de Defunción': item.causaFallecido
          }))
        }
      ]
    });
  };

  const handleExportPDF = () => {
    exportToPDF({
      filename: `Reporte_Mortalidad_${new Date().toISOString().slice(0, 10)}`,
      title: 'Análisis Epidemiológico de Mortalidad',
      subtitle: 'Esperanza de vida relativa, volumen de defunciones por entidad y causas reportadas',
      summaryCards: [
        { label: 'Defunciones Totales', value: totalDecesos, note: 'Casos registrados' },
        { label: 'Edad Promedio Global', value: `${edadPromedioGlobal} años`, note: 'Esperanza de vida relativa' },
        { label: 'Entidades Monitoreadas', value: datosMortalidad.length, note: 'Cobertura geográfica' }
      ],
      tables: [
        {
          title: 'Defunciones Registradas por Entidad Federativa',
          headers: ['Entidad Federativa', 'Defunciones Registradas', 'Proporción (%)'],
          rows: datosMortalidad.map(item => {
            const count = Number(item.fallecidos) || 0;
            const pct = totalDecesos > 0 ? ((count / totalDecesos) * 100).toFixed(1) + '%' : '0%';
            return [item.estado || 'Sin estado', count, pct];
          })
        },
        {
          title: 'Edad Promedio de Defunción por Estado',
          headers: ['Entidad Federativa', 'Edad Promedio al Fallecer (Años)'],
          rows: edadPromedioData.map(item => [
            item.estado || 'Sin estado',
            `${Number(item.edad_promedio || 0).toFixed(1)} años`
          ])
        },
        {
          title: 'Listado Nominal de Casos Reportados (Muestra)',
          headers: ['Folio', 'Edad', 'Sexo', 'Causa de Defunción'],
          rows: listaMortalidad.slice(0, 30).map(item => [
            `#${item.id}`,
            `${item.edadFallecido} años`,
            item.sexoFallecido || '—',
            item.causaFallecido || 'No especificada'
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
              <Skull className="w-7 h-7 text-[#74a1a8]" />
              Análisis Epidemiológico de Mortalidad
            </h2>
            <p className="text-sm text-slate-500">
              Edad promedio al fallecer, volumen de decesos por entidad y causas registradas
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons
            onExportExcel={handleExportExcel}
            onExportPDF={handleExportPDF}
            disabled={loading || (datosMortalidad.length === 0 && listaMortalidad.length === 0)}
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
          <p className="text-sm font-medium text-slate-600">Procesando estadísticas de mortalidad...</p>
        </div>
      )}

      {error && !loading && (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-800">
          <AlertCircle className="w-6 h-6 flex-shrink-0 text-rose-600" />
          <div>
            <h4 className="font-semibold text-sm">Error al cargar registros de mortalidad</h4>
            <p className="text-xs text-rose-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-6">
          {/* Fila 1: Gráficas de Edad Promedio y Casos por Estado */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
              <h3 className="text-base font-bold text-[#1a3b5d] mb-1">
                Edad Promedio de Fallecimiento por Estado
              </h3>
              <p className="text-xs text-slate-500 mb-4">Esperanza de vida relativa y edad promedio</p>
              <div className="h-72 w-full">
                <Bar
                  data={chartEdadesData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      y: { beginAtZero: true, title: { display: true, text: 'Años' } }
                    }
                  }}
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
              <h3 className="text-base font-bold text-[#1a3b5d] mb-1">
                Frecuencia Absoluta de Mortalidad por Estado
              </h3>
              <p className="text-xs text-slate-500 mb-4">Total de decesos documentados en el censo</p>
              <div className="h-72 w-full">
                <Bar
                  data={chartFallecidosData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      y: { beginAtZero: true, title: { display: true, text: 'Personas fallecidas' } }
                    }
                  }}
                />
              </div>
            </div>
          </div>

          {/* Fila 2: Tabla de Edad Promedio y Tabla General de Decesos */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Tabla resumen por estado */}
            <div className="lg:col-span-1 bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
              <h3 className="text-base font-bold text-[#1a3b5d] mb-1">Edad Promedio Tabular</h3>
              <p className="text-xs text-slate-500 mb-4">Por entidad censada</p>
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#4caf50] text-white text-xs uppercase font-bold sticky top-0">
                      <th className="py-2.5 px-3 rounded-l-lg">Estado</th>
                      <th className="py-2.5 px-3 rounded-r-lg text-center">Edad Promedio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {edadPromedioData.length === 0 ? (
                      <tr>
                        <td colSpan="2" className="py-4 text-center text-slate-400">Sin datos</td>
                      </tr>
                    ) : (
                      edadPromedioData.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition">
                          <td className="py-2.5 px-3 font-medium text-slate-700">{item.estado}</td>
                          <td className="py-2.5 px-3 text-center font-bold text-sky-800">
                            {Number(item.edad_promedio).toFixed(1)} años
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tabla detallada con buscador */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-sky-100 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#1a3b5d]">Registro Nominal de Mortalidad</h3>
                  <p className="text-xs text-slate-500">Detalle individual con causa de defunción</p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Buscar causa, sexo, ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-sky-200 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                  />
                </div>
              </div>

              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#1a3b5d] text-white text-xs uppercase font-bold sticky top-0">
                      <th className="py-2.5 px-3 rounded-l-lg text-center">Folio Censo</th>
                      <th className="py-2.5 px-3 text-center">Edad</th>
                      <th className="py-2.5 px-3 text-center">Sexo</th>
                      <th className="py-2.5 px-3 rounded-r-lg">Causa de Defunción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredLista.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="py-6 text-center text-slate-400">
                          No se encontraron registros de mortalidad
                        </td>
                      </tr>
                    ) : (
                      filteredLista.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition">
                          <td className="py-2.5 px-3 text-center font-mono text-xs text-slate-500">
                            #{row.id}
                          </td>
                          <td className="py-2.5 px-3 text-center font-bold text-slate-800">
                            {row.edadFallecido}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                              row.sexoFallecido === 'MUJER' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                              {row.sexoFallecido}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 font-medium">
                            {row.causaFallecido}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
