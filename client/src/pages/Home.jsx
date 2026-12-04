import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  FileText, 
  ClipboardList,
  BarChart3, 
  ShieldCheck, 
  Users, 
  Baby, 
  Dog, 
  Utensils, 
  Skull, 
  Activity, 
  Droplets,
  ArrowRight,
  HeartPulse,
  Lock,
  GraduationCap
} from 'lucide-react';

export default function Home({ onNavigate }) {
  const { user, isAlumno, isProfesor, isAdmin, isAuthenticated } = useAuth();

  const quickLinks = [
    { id: 'adultos', label: 'Adultos Vacunados', icon: ShieldCheck, color: 'text-emerald-700 bg-emerald-50' },
    { id: 'animales', label: 'Animales y Mascotas', icon: Dog, color: 'text-sky-700 bg-sky-50' },
    { id: 'pediatria', label: 'Vacunación Pediátrica', icon: Baby, color: 'text-indigo-700 bg-indigo-50' },
    { id: 'habitos', label: 'Hábitos Alimenticios', icon: Utensils, color: 'text-amber-700 bg-amber-50' },
    { id: 'mortalidad', label: 'Análisis de Mortalidad', icon: Skull, color: 'text-rose-700 bg-rose-50' },
    { id: 'morbilidad', label: 'Morbilidad y Pobreza', icon: Activity, color: 'text-purple-700 bg-purple-50' },
    { id: 'servicios', label: 'Servicios Básicos', icon: Droplets, color: 'text-blue-700 bg-blue-50' },
    { id: 'familiares', label: 'Familiares e IMC', icon: Users, color: 'text-teal-700 bg-teal-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Hero Banner Formal Institucional */}
      <div className="bg-white rounded-3xl border border-sky-100 p-8 sm:p-12 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#c2ebfd]/40 to-transparent rounded-full pointer-events-none -mr-20 -mt-20"></div>

        <div className="max-w-3xl space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-sky-100 text-[#085a8d] border border-sky-200">
            <HeartPulse className="w-4 h-4 text-[#085a8d]" />
            Plataforma Institucional de Salud Pública
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-[#1a3b5d] tracking-tight leading-tight">
            Sistema de Información de Salud Comunitaria
          </h1>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {isAlumno
              ? 'Bienvenido al entorno de captura censal. Como alumno de enfermería o ciencias de la salud, tienes acceso autorizado para el llenado y registro oficial de las 8 secciones del censo familiar.'
              : 'Plataforma integral para el levantamiento de censos familiares, monitoreo epidemiológico, evaluación somatométrica y análisis geoestadístico de determinantes sociales de la salud en la población.'}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('censo')}
              className="flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#74a1a8] hover:bg-[#f0c483] hover:text-[#1a3b5d] text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all duration-200"
            >
              <FileText className="w-5 h-5" />
              <span>{isAlumno ? 'Ir a Formulario de Censo' : 'Iniciar Captura de Censo'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {!isAlumno && (
              <button
                onClick={() => onNavigate('consultas')}
                className="flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#1a3b5d] hover:bg-[#11263d] text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all duration-200"
              >
                <BarChart3 className="w-5 h-5 text-[#f0c483]" />
                <span>Consultas Avanzadas</span>
              </button>
            )}

            {isAuthenticated && (
              <button
                onClick={() => onNavigate('visitas')}
                className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-sky-50 text-[#1a3b5d] border border-sky-200 font-bold text-sm sm:text-base shadow-sm hover:shadow-md transition-all duration-200"
              >
                <ClipboardList className="w-5 h-5 text-[#74a1a8]" />
                <span>Control de Visitas</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tarjetas Principales del Menú */}
      <div className={`grid grid-cols-1 ${isAlumno ? 'max-w-2xl mx-auto' : 'md:grid-cols-2'} gap-8`}>
        {/* Opción 1: Formulario (Disponible para todos: Alumnos, Profesores, Admin) */}
        <div 
          onClick={() => onNavigate('censo')}
          className="bg-white rounded-3xl border border-sky-100 p-8 shadow-sm hover:shadow-md hover:border-sky-300 transition-all duration-200 cursor-pointer flex flex-col justify-between group"
        >
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-sky-100 text-[#085a8d] flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileText className="w-7 h-7" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#74a1a8]">
                Módulo de Trabajo en Campo
              </span>
              <h2 className="text-2xl font-bold text-[#1a3b5d] group-hover:text-[#085a8d] transition-colors mt-1">
                Formulario de Censo Familiar
              </h2>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Captura guiada paso a paso de las 8 secciones oficiales: identificación del hogar, características de la vivienda, servicios básicos, animales y mascotas, morbilidad, mortalidad, hábitos nutricionales y padrón de integrantes con esquemas de vacunación.
              </p>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-[#74a1a8] group-hover:text-[#1a3b5d] transition-colors">
            <span>Abrir Formulario de Captura</span>
            <ArrowRight className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Opción 2: Consultas Avanzadas (Solo para Profesores y Admin) */}
        {!isAlumno && (
          <div 
            onClick={() => onNavigate('consultas')}
            className="bg-white rounded-3xl border border-sky-100 p-8 shadow-sm hover:shadow-md hover:border-sky-300 transition-all duration-200 cursor-pointer flex flex-col justify-between group"
          >
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                <BarChart3 className="w-7 h-7" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                  Módulo de Análisis Epidemiológico
                </span>
                <h2 className="text-2xl font-bold text-[#1a3b5d] group-hover:text-emerald-800 transition-colors mt-1">
                  Panel de Consultas Avanzadas
                </h2>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                  Acceso exclusivo para docentes e investigadores a los 8 módulos de inteligencia epidemiológica: tasas de vacunación en adultos y niños, control antirrábico, tablas cruzadas de mortalidad, necesidades comunitarias y determinantes de pobreza.
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-[#74a1a8] group-hover:text-[#1a3b5d] transition-colors">
              <span>Ver Reportes y Gráficas</span>
              <ArrowRight className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        )}
      </div>

      {/* Enlaces Rápidos a Reportes Específicos (Solo para Profesores y Admin) */}
      {!isAlumno && (
        <div className="bg-white rounded-3xl border border-sky-100 p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h3 className="text-lg font-bold text-[#1a3b5d]">Accesos Directos a Consultas Especializadas</h3>
              <p className="text-xs text-slate-500">Navegue de forma inmediata a cualquier módulo de análisis</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-600">
              8 Reportes Oficiales
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.id}
                  onClick={() => onNavigate('consultas')}
                  className="flex items-center space-x-3 p-3.5 rounded-2xl border border-sky-100 bg-sky-50/40 hover:bg-sky-100/60 hover:border-sky-300 transition text-left group"
                >
                  <div className={`p-2 rounded-xl ${link.color} flex-shrink-0 group-hover:scale-105 transition-transform`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-slate-700 group-hover:text-[#1a3b5d] truncate">
                    {link.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
