import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  FileText, 
  ClipboardList,
  BarChart3, 
  Home, 
  ShieldCheck, 
  Users, 
  LogOut, 
  LogIn, 
  User 
} from 'lucide-react';

export default function Navbar({ currentView, setCurrentView }) {
  const { user, isAuthenticated, logout, isAdmin, isProfesor, isAlumno } = useAuth();

  // Construir las pestañas de navegación estrictamente según el rol
  let navItems = [];

  if (isAlumno) {
    // Los alumnos acceden a Inicio, Formulario de Censo y Control de Visitas
    navItems = [
      { id: 'home', label: 'Inicio', icon: Home },
      { id: 'censo', label: 'Formulario de Censo', icon: FileText },
      { id: 'visitas', label: 'Control de Visitas', icon: ClipboardList }
    ];
  } else {
    // Profesores y Administradores pueden ver Inicio, Formulario, Control de Visitas y Consultas
    navItems = [
      { id: 'home', label: 'Inicio', icon: Home },
      { id: 'censo', label: 'Captura de Censo', icon: FileText },
      ...(isAuthenticated ? [{ id: 'visitas', label: 'Control de Visitas', icon: ClipboardList }] : []),
      { id: 'consultas', label: 'Consultas Avanzadas', icon: BarChart3 },
    ];

    // Profesores y Administradores pueden ver la pestaña de usuarios
    if (isAuthenticated && (isAdmin || isProfesor)) {
      navItems.push({ id: 'usuarios', label: 'Usuarios', icon: Users });
    }
  }

  const getRoleBadge = (rol) => {
    switch (rol) {
      case 'admin':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
            Administrador
          </span>
        );
      case 'profesor':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
            Profesor
          </span>
        );
      case 'alumno':
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Alumno
          </span>
        );
    }
  };

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-sky-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo y Nombre Institucional */}
          <div 
            onClick={() => setCurrentView('home')} 
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#1a3b5d] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform duration-200">
              <Building2 className="w-6 h-6 text-[#f0c483]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-bold text-[#1a3b5d] tracking-tight">SALUD COMUNITARIA</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 hidden sm:flex items-center">
                  <ShieldCheck className="w-3 h-3 mr-1" /> Oficial
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden md:block">
                Sistema Integral de Información Epidemiológica y Censo Familiar
              </p>
            </div>
          </div>

          {/* Menú de Navegación y Perfil */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <nav className="flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id)}
                    className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-[#1a3b5d] text-white shadow-sm'
                        : 'text-[#1a3b5d] hover:bg-[#d8f1fc]/60 hover:text-[#085a8d]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#f0c483]' : 'text-[#74a1a8]'}`} />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />

            {/* Estado de Autenticación */}
            {isAuthenticated ? (
              <div className={`flex items-center space-x-2 border px-3 py-1.5 rounded-2xl transition ${
                currentView === 'perfil'
                  ? 'bg-sky-50 border-[#085a8d] ring-1 ring-[#085a8d]/30'
                  : 'bg-slate-50 border-slate-200'
              }`}>
                <button
                  type="button"
                  onClick={() => setCurrentView('perfil')}
                  title="Ver Mi Perfil"
                  className="flex items-center space-x-2 text-left hover:opacity-80 transition cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-[#1a3b5d] text-[#f0c483] flex items-center justify-center font-bold text-xs">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="text-left hidden lg:block leading-tight">
                    <div className="text-xs font-bold text-slate-800 truncate max-w-[130px]">
                      {user?.nombre || user?.email}
                    </div>
                    <div>{getRoleBadge(user?.rol)}</div>
                  </div>
                </button>
                <button
                  onClick={logout}
                  title="Cerrar Sesión"
                  className="p-1.5 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setCurrentView('login')}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#74a1a8] hover:bg-[#f0c483] hover:text-[#1a3b5d] text-white font-bold text-xs sm:text-sm shadow-sm transition"
              >
                <LogIn className="w-4 h-4" />
                <span>Iniciar Sesión</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
