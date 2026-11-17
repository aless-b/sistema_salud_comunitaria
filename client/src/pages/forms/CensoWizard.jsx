import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Home, 
  Droplets, 
  Dog, 
  Skull, 
  Activity, 
  Utensils, 
  Users, 
  Check, 
  Sparkles,
  BarChart3,
  RotateCcw
} from 'lucide-react';

import Seccion1 from './Seccion1';
import Seccion2 from './Seccion2';
import Seccion2_2 from './Seccion2_2';
import Seccion2_3 from './Seccion2_3';
import Seccion3_1 from './Seccion3_1';
import Seccion3_2 from './Seccion3_2';
import Seccion4 from './Seccion4';
import Seccion5 from './Seccion5';

export default function CensoWizard({ onFinishToDashboard, onGoHome }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [familyId, setFamilyId] = useState(null);
  const [censusSummary, setCensusSummary] = useState(null);

  const steps = [
    { num: 1, title: 'Datos Familiares', sub: 'Secc. 1', icon: Users },
    { num: 2, title: 'Hogar', sub: 'Secc. 2', icon: Home },
    { num: 3, title: 'Servicios', sub: 'Secc. 2.2', icon: Droplets },
    { num: 4, title: 'Animales', sub: 'Secc. 2.3', icon: Dog },
    { num: 5, title: 'Mortalidad', sub: 'Secc. 3.1', icon: Skull },
    { num: 6, title: 'Morbilidad', sub: 'Secc. 3.2', icon: Activity },
    { num: 7, title: 'Alimentación', sub: 'Secc. 4', icon: Utensils },
    { num: 8, title: 'Padrón y Vacunas', sub: 'Secc. 5', icon: CheckCircle2 },
  ];

  const handleStepComplete = (data) => {
    if (data && data.familyId) {
      setFamilyId(data.familyId);
    }
    if (currentStep < 8) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Finalizado paso 8
      setCensusSummary(data);
      setCurrentStep(9); // Pantalla de éxito
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRestart = () => {
    setFamilyId(null);
    setCensusSummary(null);
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const progressPercentage = Math.min(100, Math.round(((currentStep - 1) / 7) * 100));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner / Barra de Progreso Formal */}
      {currentStep <= 8 && (
        <div className="bg-white rounded-3xl border border-sky-100 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#085a8d] bg-sky-100 px-3 py-1 rounded-full">
                Levantamiento Oficial de Censo
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a3b5d] mt-2">
                Cuestionario Epidemiológico Familiar
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Paso {currentStep} de 8 — Complete la información para cada sección
              </p>
            </div>

            <div className="flex items-center gap-3 self-stretch sm:self-auto bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl">
              <div className="text-right">
                <div className="text-xs text-slate-400 font-bold uppercase">Progreso</div>
                <div className="text-xl font-black text-[#1a3b5d]">{progressPercentage}%</div>
              </div>
              <div className="w-10 h-10 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin-slow flex items-center justify-center text-xs font-bold text-emerald-600">
                ✓
              </div>
            </div>
          </div>

          {/* Barra de progreso interactiva */}
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#74a1a8] to-[#4caf50] h-2.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          {/* Stepper con Iconos */}
          <div className="hidden md:grid grid-cols-8 gap-2 pt-2">
            {steps.map((st) => {
              const Icon = st.icon;
              const isPast = currentStep > st.num;
              const isCurrent = currentStep === st.num;
              return (
                <div
                  key={st.num}
                  className={`flex flex-col items-center text-center p-2 rounded-xl transition ${
                    isCurrent
                      ? 'bg-sky-50 border border-sky-300'
                      : isPast
                      ? 'text-emerald-700'
                      : 'text-slate-400'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center mb-1 text-xs font-bold ${
                      isCurrent
                        ? 'bg-[#1a3b5d] text-[#f0c483] shadow-sm'
                        : isPast
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isPast ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span className="text-[11px] font-bold truncate max-w-full text-slate-800">
                    {st.title}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {st.sub}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Renderizado de Sección según Paso */}
      {currentStep === 1 && (
        <Seccion1 onComplete={handleStepComplete} />
      )}
      {currentStep === 2 && (
        <Seccion2
          onComplete={handleStepComplete}
          onPrev={() => setCurrentStep(1)}
        />
      )}
      {currentStep === 3 && (
        <Seccion2_2
          onComplete={handleStepComplete}
          onPrev={() => setCurrentStep(2)}
        />
      )}
      {currentStep === 4 && (
        <Seccion2_3
          onComplete={handleStepComplete}
          onPrev={() => setCurrentStep(3)}
        />
      )}
      {currentStep === 5 && (
        <Seccion3_1
          familyId={familyId}
          onComplete={handleStepComplete}
          onPrev={() => setCurrentStep(4)}
        />
      )}
      {currentStep === 6 && (
        <Seccion3_2
          familyId={familyId}
          onComplete={handleStepComplete}
          onPrev={() => setCurrentStep(5)}
        />
      )}
      {currentStep === 7 && (
        <Seccion4
          familyId={familyId}
          onComplete={handleStepComplete}
          onPrev={() => setCurrentStep(6)}
        />
      )}
      {currentStep === 8 && (
        <Seccion5
          familyId={familyId}
          onComplete={handleStepComplete}
          onPrev={() => setCurrentStep(7)}
        />
      )}

      {/* Pantalla de Éxito al Finalizar */}
      {currentStep === 9 && (
        <div className="bg-white rounded-3xl border border-sky-100 p-8 sm:p-12 shadow-sm text-center max-w-2xl mx-auto space-y-6">
          <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5" /> Folio Concluido con Éxito
            </span>
            <h2 className="text-3xl font-extrabold text-[#1a3b5d]">
              ¡Censo Familiar Registrado!
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Todas las secciones (identificación, hogar, servicios, animales, morbilidad, mortalidad, nutrición y padrón familiar) han sido procesadas e insertadas correctamente en la base de datos comunitaria.
            </p>
          </div>

          {familyId && (
            <div className="inline-block p-4 rounded-2xl bg-sky-50 border border-sky-200">
              <span className="text-xs text-sky-800 font-bold uppercase">Número de Folio Familiar:</span>
              <div className="text-2xl font-black text-[#1a3b5d]">#{familyId}</div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <button
              onClick={handleRestart}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-white border border-sky-200 text-[#1a3b5d] hover:bg-sky-50 text-sm font-bold shadow-sm transition"
            >
              <RotateCcw className="w-4 h-4" />
              Capturar Nueva Familia
            </button>

            {onFinishToDashboard && (
              <button
                onClick={onFinishToDashboard}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#1a3b5d] hover:bg-[#11263d] text-white text-sm font-bold shadow-md hover:shadow-lg transition"
              >
                <BarChart3 className="w-4 h-4 text-[#f0c483]" />
                Ir a Consultas Avanzadas
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
