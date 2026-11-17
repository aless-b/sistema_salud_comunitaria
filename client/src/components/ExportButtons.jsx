import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Check, Loader2 } from 'lucide-react';

/**
 * Componente de botones de exportación institucional para Excel y PDF
 * Permite descargar el reporte en ambos formatos con retroalimentación visual.
 */
export default function ExportButtons({ onExportExcel, onExportPDF, disabled = false, size = 'md' }) {
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);
  const [doneExcel, setDoneExcel] = useState(false);
  const [donePDF, setDonePDF] = useState(false);

  const handleExcel = async () => {
    if (!onExportExcel || loadingExcel || disabled) return;
    try {
      setLoadingExcel(true);
      await Promise.resolve(onExportExcel());
      setDoneExcel(true);
      setTimeout(() => setDoneExcel(false), 2500);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingExcel(false);
    }
  };

  const handlePDF = async () => {
    if (!onExportPDF || loadingPDF || disabled) return;
    try {
      setLoadingPDF(true);
      await Promise.resolve(onExportPDF());
      setDonePDF(true);
      setTimeout(() => setDonePDF(false), 2500);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPDF(false);
    }
  };

  const isSmall = size === 'sm';

  return (
    <div className="flex items-center space-x-2">
      {/* Botón Excel */}
      {onExportExcel && (
        <button
          type="button"
          onClick={handleExcel}
          disabled={disabled || loadingExcel}
          title="Descargar datos en formato Microsoft Excel (.xlsx)"
          className={`inline-flex items-center gap-1.5 font-bold rounded-xl border transition-all duration-200 shadow-sm ${
            isSmall ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
          } ${
            doneExcel
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white hover:bg-emerald-50 text-emerald-800 border-emerald-300 hover:border-emerald-400'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {loadingExcel ? (
            <Loader2 className={`animate-spin ${isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
          ) : doneExcel ? (
            <Check className={`${isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
          ) : (
            <FileSpreadsheet className={`text-emerald-600 ${isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
          )}
          <span>{doneExcel ? '¡Listo!' : 'Excel (.xlsx)'}</span>
        </button>
      )}

      {/* Botón PDF */}
      {onExportPDF && (
        <button
          type="button"
          onClick={handlePDF}
          disabled={disabled || loadingPDF}
          title="Descargar reporte formal en formato PDF oficial"
          className={`inline-flex items-center gap-1.5 font-bold rounded-xl border transition-all duration-200 shadow-sm ${
            isSmall ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
          } ${
            donePDF
              ? 'bg-rose-600 text-white border-rose-600'
              : 'bg-white hover:bg-rose-50 text-rose-800 border-rose-300 hover:border-rose-400'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {loadingPDF ? (
            <Loader2 className={`animate-spin ${isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
          ) : donePDF ? (
            <Check className={`${isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
          ) : (
            <FileText className={`text-rose-600 ${isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
          )}
          <span>{donePDF ? '¡Listo!' : 'PDF Oficial'}</span>
        </button>
      )}
    </div>
  );
}
