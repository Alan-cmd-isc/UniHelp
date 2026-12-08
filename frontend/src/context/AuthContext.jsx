import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getStoredUser, getToken, setStoredUser, setToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [loading, setLoading] = useState(true);

  // Validar el token guardado contra GET /api/auth/me
  useEffect(() => {
    let active = true;

    async function validateSession() {
      if (!getToken()) {
        setLoading(false);
        return;
      }

      try {
        const data = await api.get('/auth/me');
        if (!active) return;
        setUser(data.user);
        setStoredUser(data.user);
      } catch {
        if (!active) return;
        setToken(null);
        setStoredUser(null);
        setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    validateSession();
    return () => {
      active = false;
    };
  }, []);

  // El cliente API emite este evento cuando el backend responde 401
  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener('unihelp:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('unihelp:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    setToken(data.token);
    setStoredUser(data.user);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    return api.post('/auth/register', payload);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setStoredUser(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, isAuthenticated: Boolean(user) }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
