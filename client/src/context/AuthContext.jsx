import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('censo_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('censo_token') || null;
  });

  const [loading, setLoading] = useState(true);

  // Verificar la validez del token al cargar la app
  useEffect(() => {
    const verifyStoredToken = async () => {
      const savedToken = localStorage.getItem('censo_token');
      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/auth/me', {
          headers: {
            'Authorization': `Bearer ${savedToken}`
          }
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUser(data.user);
            localStorage.setItem('censo_user', JSON.stringify(data.user));
          }
        } else {
          // Token inválido o expirado
          logout();
        }
      } catch (err) {
        console.error('Error verificando sesión:', err);
      } finally {
        setLoading(false);
      }
    };

    verifyStoredToken();
  }, []);

  const login = async (email, password) => {
    const res = await fetch('/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Credenciales inválidas');
    }

    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('censo_token', data.token);
    localStorage.setItem('censo_user', JSON.stringify(data.user));

    return data.user;
  };

  const register = async (nombre, email, password, rol) => {
    const res = await fetch('/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ nombre, email, password, rol })
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Error al registrar usuario');
    }

    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('censo_token', data.token);
    localStorage.setItem('censo_user', JSON.stringify(data.user));

    return data.user;
  };

  const updateProfile = async (nombre) => {
    const res = await fetch('/auth/me', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ nombre })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Error al actualizar perfil');
    }

    setUser(data.user);
    localStorage.setItem('censo_user', JSON.stringify(data.user));
    return data.user;
  };

  const changePassword = async (currentPassword, newPassword) => {
    const res = await fetch('/auth/me/password', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ currentPassword, newPassword })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Error al cambiar contraseña');
    }

    return data.message;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('censo_token');
    localStorage.removeItem('censo_user');
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.rol === 'admin',
    isProfesor: user?.rol === 'profesor',
    isAlumno: user?.rol === 'alumno',
    login,
    register,
    updateProfile,
    changePassword,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
}
