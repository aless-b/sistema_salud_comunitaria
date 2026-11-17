import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  ShieldCheck, 
  RefreshCw, 
  Search, 
  Calendar, 
  ArrowLeft, 
  Trash2, 
  UserCog, 
  AlertCircle,
  CheckCircle2,
  Lock
} from 'lucide-react';
import ExportButtons from '../components/ExportButtons';
import { exportToExcel, exportToPDF } from '../utils/exportUtils';

export default function UsuariosAdmin({ onBack }) {
  const { token, user: currentUser, isAdmin, isProfesor } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('todos');

  // Modal para confirmación de eliminación
  const [userToDelete, setUserToDelete] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/auth/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Error al obtener usuarios');
      }

      setUsers(data.users || []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Modificar rol de usuario (solo administrador)
  const handleRoleChange = async (userId, newRole) => {
    if (!isAdmin) return;
    setActionLoading(true);
    setError(null);
    setActionSuccess(null);

    try {
      const res = await fetch(`/auth/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rol: newRole })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'No se pudo actualizar el rol');
      }

      setActionSuccess(`Rol actualizado exitosamente a [${newRole}]`);
      // Actualizar estado local
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, rol: newRole } : u));
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error al cambiar rol');
    } finally {
      setActionLoading(false);
    }
  };

  // Eliminar usuario (solo administrador)
  const confirmDeleteUser = async () => {
    if (!userToDelete || !isAdmin) return;
    setActionLoading(true);
    setError(null);
    setActionSuccess(null);

    try {
      const res = await fetch(`/auth/users/${userToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'No se pudo eliminar el usuario');
      }

      setActionSuccess(`Usuario "${userToDelete.nombre}" eliminado exitosamente.`);
      setUsers(prev => prev.filter(u => u.id !== userToDelete.id));
      setUserToDelete(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error al eliminar usuario');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'todos' || u.rol === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (rol) => {
    switch (rol) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
            Administrador
          </span>
        );
      case 'profesor':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-800 border border-sky-200">
            Profesor
          </span>
        );
      case 'alumno':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Alumno
          </span>
        );
    }
  };

  const handleExportExcel = () => {
    exportToExcel({
      filename: `Padron_Usuarios_${new Date().toISOString().slice(0, 10)}`,
      sheets: [
        {
          sheetName: 'Usuarios Registrados',
          data: filteredUsers.map((u) => ({
            'ID Usuario': u.id,
            'Nombre Completo': u.nombre,
            'Correo Institucional': u.email,
            'Rol Asignado': u.rol ? u.rol.toUpperCase() : 'ALUMNO',
            'Fecha y Hora de Creación': u.created_at
              ? new Date(u.created_at).toLocaleString('es-MX')
              : 'N/A'
          }))
        }
      ]
    });
  };

  const handleExportPDF = () => {
    const totalAdmins = users.filter(u => u.rol === 'admin').length;
    const totalProfes = users.filter(u => u.rol === 'profesor').length;
    const totalAlumnos = users.filter(u => u.rol === 'alumno').length;

    exportToPDF({
      filename: `Padron_Usuarios_${new Date().toISOString().slice(0, 10)}`,
      title: 'Padrón Oficial de Usuarios del Sistema',
      subtitle: 'Nómina y control de acceso institucional con marcas de tiempo',
      summaryCards: [
        { label: 'Total de Usuarios', value: users.length, note: 'Cuentas activas' },
        { label: 'Administradores', value: totalAdmins, note: 'Gestión total' },
        { label: 'Profesores', value: totalProfes, note: 'Supervisión/Reportes' },
        { label: 'Alumnos', value: totalAlumnos, note: 'Levantamiento censal' }
      ],
      tables: [
        {
          title: 'Directorio de Cuentas y Privilegios',
          headers: ['ID', 'Nombre Completo', 'Correo Electrónico', 'Rol Asignado', 'Fecha de Registro'],
          rows: filteredUsers.map((u) => [
            `#${u.id}`,
            u.nombre || '—',
            u.email || '—',
            (u.rol || 'alumno').toUpperCase(),
            u.created_at ? new Date(u.created_at).toLocaleString('es-MX') : '—'
          ])
        }
      ]
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-sky-200 gap-3">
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
              Padrón de Usuarios del Sistema
            </h2>
            <p className="text-sm text-slate-500">
              Control de acceso con roles (Alumno, Profesor, Administrador) y timestamp de registro
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons
            onExportExcel={handleExportExcel}
            onExportPDF={handleExportPDF}
            disabled={loading || filteredUsers.length === 0}
          />
          <button
            onClick={fetchUsers}
            disabled={loading || actionLoading}
            className="flex items-center gap-2 px-4 py-2 bg-white text-[#1a3b5d] border border-sky-200 rounded-xl hover:bg-sky-50 text-sm font-semibold shadow-sm transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Actualizar Lista
          </button>
        </div>
      </div>

      {/* Aviso informativo de permisos según rol */}
      {isProfesor && !isAdmin && (
        <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 flex items-center gap-3 text-sky-900 text-xs sm:text-sm font-medium">
          <Lock className="w-5 h-5 text-sky-700 flex-shrink-0" />
          <span>
            <strong>Modo Solo Lectura para Profesores:</strong> Puedes consultar la nómina completa de usuarios y sus marcas de tiempo. Las funciones de modificación y eliminación de usuarios están reservadas para los Administradores.
          </span>
        </div>
      )}

      {isAdmin && (
        <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 flex items-center gap-3 text-purple-900 text-xs sm:text-sm font-medium">
          <ShieldCheck className="w-5 h-5 text-purple-700 flex-shrink-0" />
          <span>
            <strong>Privilegios de Administrador Activos:</strong> Tienes autorización completa para asignar o cambiar roles y eliminar cuentas de usuario.
          </span>
        </div>
      )}

      {/* Mensajes de feedback */}
      {actionSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Controles de búsqueda y filtros */}
      <div className="bg-white rounded-2xl border border-sky-100 p-4 shadow-sm flex flex-col sm:flex-row justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Buscar por nombre o correo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8]"
          />
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-slate-500 uppercase">Filtrar Rol:</span>
          {['todos', 'admin', 'profesor', 'alumno'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                roleFilter === r
                  ? 'bg-[#1a3b5d] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla de Usuarios */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#1a3b5d] text-white text-xs uppercase font-bold tracking-wider">
                <th className="py-3.5 px-4 text-center">ID</th>
                <th className="py-3.5 px-4">Nombre Completo</th>
                <th className="py-3.5 px-4">Correo Electrónico</th>
                <th className="py-3.5 px-4 text-center">Rol Asignado</th>
                <th className="py-3.5 px-4">Timestamp de Creación</th>
                {isAdmin && <th className="py-3.5 px-4 text-center">Acciones (Admin)</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="py-12 text-center text-slate-500">
                    <div className="w-8 h-8 border-3 border-[#74a1a8] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    Cargando usuarios registrados...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="py-12 text-center text-slate-400">
                    No se encontraron usuarios coincidentes con los criterios.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isCurrent = u.id === currentUser?.id;
                  const dateObj = u.created_at ? new Date(u.created_at) : null;
                  const formattedDate = dateObj
                    ? dateObj.toLocaleString('es-MX', {
                        year: 'numeric',
                        month: 'short',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })
                    : 'Reciente';

                  return (
                    <tr key={u.id} className="hover:bg-sky-50/40 transition">
                      <td className="py-3 px-4 text-center font-mono text-xs font-bold text-slate-500">
                        #{u.id}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-800 flex items-center gap-2">
                        {u.nombre}
                        {isCurrent && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            (Tú)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">
                        {u.email}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {isAdmin && !isCurrent ? (
                          <div className="inline-flex items-center">
                            <select
                              value={u.rol}
                              disabled={actionLoading}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              className="px-2.5 py-1 text-xs font-bold rounded-xl border border-sky-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#74a1a8] cursor-pointer"
                            >
                              <option value="alumno">Alumno</option>
                              <option value="profesor">Profesor</option>
                              <option value="admin">Administrador</option>
                            </select>
                          </div>
                        ) : (
                          getRoleBadge(u.rol)
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs font-mono text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{formattedDate}</span>
                        </div>
                      </td>
                      {isAdmin && (
                        <td className="py-3 px-4 text-center">
                          {isCurrent ? (
                            <span className="text-[11px] text-slate-400 font-medium italic">En sesión</span>
                          ) : (
                            <button
                              onClick={() => setUserToDelete(u)}
                              disabled={actionLoading}
                              className="p-1.5 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition"
                              title="Eliminar usuario"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de confirmación para eliminar usuario */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl border border-sky-100 p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-slate-900">¿Eliminar usuario?</h3>
              <p className="text-xs text-slate-500">
                Esta acción es irreversible y eliminará el acceso de <strong>{userToDelete.nombre}</strong> ({userToDelete.email}).
              </p>
            </div>

            <div className="flex items-center gap-3 pt-3">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                disabled={actionLoading}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteUser}
                disabled={actionLoading}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
              >
                {actionLoading ? 'Eliminando...' : 'Sí, Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
