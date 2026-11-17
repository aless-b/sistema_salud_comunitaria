import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  Lock, 
  Mail, 
  User, 
  ShieldCheck, 
  GraduationCap, 
  Briefcase, 
  Eye, 
  EyeOff, 
  AlertCircle,
  ArrowRight
} from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const { login, register } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Campos de formulario
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('alumno');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isRegisterMode) {
        await register(nombre, email, password, rol);
      } else {
        await login(email, password);
      }
      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error durante la autenticación');
    } finally {
      setLoading(false);
    }
  };

  // Relleno rápido para pruebas de demostración
  const handleQuickFill = (roleType) => {
    setIsRegisterMode(false);
    setError(null);
    if (roleType === 'admin') {
      setEmail('admin@salud.uaa.mx');
      setPassword('Password123!');
    } else if (roleType === 'profesor') {
      setEmail('profesor@salud.uaa.mx');
      setPassword('Password123!');
    } else {
      setEmail('alumno@salud.uaa.mx');
      setPassword('Password123!');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        {/* Cabecera del Sistema */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#1a3b5d] text-[#f0c483] flex items-center justify-center mx-auto shadow-md">
            <Building2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-[#1a3b5d] tracking-tight">
            SALUD COMUNITARIA
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Acceso Seguro al Censo Familiar y Registro Epidemiológico
          </p>
        </div>

        {/* Tarjeta de Autenticación */}
        <div className="bg-white rounded-3xl border border-sky-100 p-6 sm:p-8 shadow-xl space-y-6">
          {/* Selector de Modo: Login vs Registro */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl">
            <button
              type="button"
              onClick={() => { setIsRegisterMode(false); setError(null); }}
              className={`py-2 text-xs font-bold rounded-xl transition ${
                !isRegisterMode
                  ? 'bg-white text-[#1a3b5d] shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => { setIsRegisterMode(true); setError(null); }}
              className={`py-2 text-xs font-bold rounded-xl transition ${
                isRegisterMode
                  ? 'bg-white text-[#1a3b5d] shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Registrar Cuenta
            </button>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-800 text-xs font-medium animate-shake">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegisterMode && (
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Nombre Completo *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Ej. Ana Karen Martínez"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Correo Electrónico *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  placeholder="usuario@salud.uaa.mx"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Contraseña *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isRegisterMode && (
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                  Rol en el Sistema *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'alumno', label: 'Alumno', icon: GraduationCap },
                    { id: 'profesor', label: 'Profesor', icon: Briefcase },
                    { id: 'admin', label: 'Admin', icon: ShieldCheck },
                  ].map((r) => {
                    const Icon = r.icon;
                    const isSelected = rol === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRol(r.id)}
                        className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-bold transition ${
                          isSelected
                            ? 'bg-sky-50 border-[#085a8d] text-[#085a8d] shadow-sm'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                        }`}
                      >
                        <Icon className="w-4 h-4 mb-1" />
                        <span>{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 flex items-center justify-center gap-2 py-3.5 bg-[#74a1a8] hover:bg-[#f0c483] hover:text-[#1a3b5d] text-white font-bold rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 text-sm"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Procesando...</span>
                </>
              ) : (
                <>
                  <span>{isRegisterMode ? 'Crear Cuenta Segura' : 'Ingresar al Sistema'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Accesos Rápidos para Evaluación / Demostración */}
          <div className="pt-4 border-t border-slate-100">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center mb-2.5">
              Cuentas de Demostración Rápida
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('admin')}
                className="py-1.5 px-2 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 text-[11px] font-semibold border border-purple-200 transition"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('profesor')}
                className="py-1.5 px-2 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 text-[11px] font-semibold border border-sky-200 transition"
              >
                Profesor
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('alumno')}
                className="py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold border border-emerald-200 transition"
              >
                Alumno
              </button>
            </div>
          </div>
        </div>

        {/* Nota de Seguridad */}
        <p className="text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Protección con JWT, tokens criptográficos y cifrado seguro de contraseñas.
        </p>
      </div>
    </div>
  );
}
