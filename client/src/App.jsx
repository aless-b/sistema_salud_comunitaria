import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import CensoWizard from './pages/forms/CensoWizard';
import ConsultasDashboard from './pages/consultas/ConsultasDashboard';
import Login from './pages/Login';
import UsuariosAdmin from './pages/UsuariosAdmin';
import Perfil from './pages/Perfil';
import ControlVisitas from './pages/ControlVisitas';
import AvisoPrivacidadModal from './components/AvisoPrivacidadModal';
import { ShieldCheck } from 'lucide-react';

function MainContent() {
  const { isAuthenticated, isAlumno, isAdmin, isProfesor } = useAuth();
  const [currentView, setCurrentView] = useState('home');
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  // Proteger vistas privadas y restringir módulos exclusivos de Profesor/Admin
  React.useEffect(() => {
    const protectedViews = ['censo', 'visitas', 'consultas', 'usuarios', 'perfil'];
    if (!isAuthenticated && protectedViews.includes(currentView)) {
      setCurrentView('login');
      return;
    }
    if (isAuthenticated && isAlumno && (currentView === 'consultas' || currentView === 'usuarios')) {
      setCurrentView('home');
    }
  }, [isAuthenticated, isAlumno, currentView]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#f4f9fc] via-[#d8f1fc] to-[#c2ebfd]">
      {/* Barra de Navegación Superior */}
      <Navbar currentView={currentView} setCurrentView={setCurrentView} />

      {/* Contenido Principal Dinámico */}
      <main className="flex-1 pb-16">
        {currentView === 'home' && (
          <Home onNavigate={(view) => setCurrentView(isAuthenticated || view === 'home' ? view : 'login')} />
        )}

        {currentView === 'login' && (
          <Login onLoginSuccess={() => setCurrentView('home')} />
        )}

        {currentView === 'censo' && isAuthenticated && (
          <CensoWizard
            onFinishToDashboard={!isAlumno ? () => setCurrentView('consultas') : null}
            onGoHome={() => setCurrentView('home')}
          />
        )}

        {currentView === 'visitas' && isAuthenticated && (
          <ControlVisitas
            onBack={() => setCurrentView('home')}
          />
        )}

        {currentView === 'consultas' && (isAdmin || isProfesor) && (
          <ConsultasDashboard
            onGoHome={() => setCurrentView('home')}
          />
        )}

        {currentView === 'usuarios' && (isAdmin || isProfesor) && (
          <UsuariosAdmin
            onBack={() => setCurrentView('home')}
          />
        )}

        {currentView === 'perfil' && isAuthenticated && (
          <Perfil
            onBack={() => setCurrentView('home')}
          />
        )}
      </main>

      {/* Pie de Página Formal Institucional con Enlace Legal */}
      <footer className="bg-white/85 backdrop-blur-md border-t border-sky-100 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-bold text-[#1a3b5d]">Salud Comunitaria & Censo Familiar</span>
            <span>•</span>
            <span>Arquitectura MVC</span>
            <span>•</span>
            <span>React + Tailwind CSS + JWT Seguro</span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowPrivacyModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#085a8d] border border-sky-200 transition font-semibold"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#085a8d]" />
              <span>Aviso de Privacidad (LGPDPPSO)</span>
            </button>
            <span className="hidden md:inline">•</span>
            <span className="hidden md:inline">Universidad Autónoma de Aguascalientes</span>
          </div>
        </div>
      </footer>

      {/* Modal de Aviso de Privacidad Integral */}
      <AvisoPrivacidadModal
        isOpen={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}
