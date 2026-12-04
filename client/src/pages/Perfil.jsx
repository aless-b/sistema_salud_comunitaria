import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Mail,
  ShieldCheck,
  Calendar,
  Lock,
  Save,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  GraduationCap,
  Briefcase
} from 'lucide-react';

export default function Perfil({ onBack }) {
  const { user, updateProfile, changePassword, isAdmin, isProfesor, isAlumno } = useAuth();

  // Estado de datos de perfil
  const [nombre, setNombre] = useState(user?.nombre || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);
  const [profileError, setProfileError] = useState(null);

  // Estado de cambio de contraseña
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMsg, setPwdMsg] = useState(null);
  const [pwdError, setPwdError] = useState(null);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileError(null);
    setProfileLoading(true);

    try {
      await updateProfile(nombre);
      setProfileMsg('Tu nombre se actualizó correctamente.');
    } catch (err) {
      setProfileError(err.message || 'No se pudo actualizar el perfil.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwdMsg(null);
    setPwdError(null);

    if (newPassword.length < 6) {
      setPwdError('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdError('La nueva contraseña y su confirmación no coinciden.');
      return;
    }

    setPwdLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setPwdMsg('Contraseña actualizada correctamente.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwdError(err.message || 'No se pudo cambiar la contraseña.');
    } finally {
      setPwdLoading(false);
    }
  };

  const getRoleDetails = () => {
    if (isAdmin) {
      return {
        label: 'Administrador',
        icon: ShieldCheck,
        badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
        permissions: [
          'Captura de las 8 secciones del Censo Familiar',
          'Consulta y exportación (Excel/PDF) de los 8 reportes epidemiológicos',
          'Visualización, cambio de roles y eliminación de cuentas de usuario'
        ]
      };
    }
    if (isProfesor) {
      return {
        label: 'Profesor',
        icon: Briefcase,
        badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
        permissions: [
          'Captura de las 8 secciones del Censo Familiar',
          'Consulta y exportación (Excel/PDF) de los 8 reportes epidemiológicos',
          'Consulta en modo solo lectura de la nómina de usuarios'
        ]
      };
    }
    return {
      label: 'Alumno',
      icon: GraduationCap,
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      permissions: [
        'Captura oficial de las 8 secciones del Censo Familiar en campo',
        'Captura y seguimiento de Control de Visitas por hogar',
        'Acceso al Aviso de Privacidad y Consentimiento Informado'
      ]
    };
  };

  const roleInfo = getRoleDetails();
  const RoleIcon = roleInfo.icon;
  const formattedDate = user?.created_at
    ? new Date(user.created_at).toLocaleString('es-MX', {
        year: 'numeric',
        month: 'long',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    : 'Reciente';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Encabezado */}
      <div className="flex items-center space-x-3 pb-4 border-b border-sky-200">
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
            <User className="w-7 h-7 text-[#74a1a8]" />
            Mi Perfil de Usuario
          </h2>
          <p className="text-sm text-slate-500">
            Consulta los detalles de tu cuenta institucional, permisos asignados y actualiza tu contraseña
          </p>
        </div>
      </div>

      {/* Tarjeta resumen de identidad */}
      <div className="bg-white rounded-3xl border border-sky-100 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-[#1a3b5d] text-[#f0c483] flex items-center justify-center shadow-md flex-shrink-0">
            <User className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-extrabold text-[#1a3b5d]">{user?.nombre}</h3>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${roleInfo.badgeClass}`}>
                <RoleIcon className="w-3.5 h-3.5" />
                {roleInfo.label}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-[#74a1a8]" />
                {user?.email}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#74a1a8]" />
                Registrado: {formattedDate}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-sky-50/70 border border-sky-100 rounded-2xl p-4 md:max-w-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#085a8d] mb-1.5">
            Permisos de tu rol ({roleInfo.label})
          </div>
          <ul className="space-y-1 text-xs text-slate-600">
            {roleInfo.permissions.map((perm, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{perm}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Formularios de Perfil y Contraseña */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulario 1: Datos Generales */}
        <form onSubmit={handleProfileSubmit} className="bg-white rounded-3xl border border-sky-100 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-sky-100">
            <div className="p-2 rounded-xl bg-sky-50 text-[#085a8d] border border-sky-200">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1a3b5d]">Información de la Cuenta</h3>
              <p className="text-xs text-slate-500">El correo y el rol son administrados por la institución</p>
            </div>
          </div>

          {profileMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{profileMsg}</span>
            </div>
          )}
          {profileError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Nombre Completo *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Correo Electrónico (Solo lectura)
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Rol Asignado (Solo lectura)
            </label>
            <input
              type="text"
              disabled
              value={roleInfo.label}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
            />
          </div>

          <button
            type="submit"
            disabled={profileLoading}
            className="w-full py-2.5 rounded-xl bg-[#74a1a8] hover:bg-[#f0c483] hover:text-[#1a3b5d] text-white font-bold text-sm shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{profileLoading ? 'Guardando...' : 'Guardar Nombre'}</span>
          </button>
        </form>

        {/* Formulario 2: Cambio de Contraseña */}
        <form onSubmit={handlePasswordSubmit} className="bg-white rounded-3xl border border-sky-100 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-sky-100">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1a3b5d]">Seguridad y Contraseña</h3>
              <p className="text-xs text-slate-500">Se almacena cifrada de forma irreversible con bcrypt</p>
            </div>
          </div>

          {pwdMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{pwdMsg}</span>
            </div>
          )}
          {pwdError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{pwdError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Contraseña Actual *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type={showCurrent ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Nueva Contraseña *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type={showNew ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Mínimo 6 caracteres"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Confirmar Nueva Contraseña *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type={showNew ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Repite la nueva contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={pwdLoading}
            className="w-full py-2.5 rounded-xl bg-[#1a3b5d] hover:bg-[#11263d] text-white font-bold text-sm shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <KeyRound className="w-4 h-4 text-[#f0c483]" />
            <span>{pwdLoading ? 'Actualizando...' : 'Actualizar Contraseña'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
