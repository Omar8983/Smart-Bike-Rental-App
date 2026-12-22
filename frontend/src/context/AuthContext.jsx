import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../api/client';

const AuthContext = createContext(null);

function readUser(token) {
  if (!token) return null;
  try {
    const claims = jwtDecode(token);
    if (claims.exp && claims.exp * 1000 <= Date.now()) return null;
    return { user_id: claims.sub, role: claims.role };
  } catch { return null; }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem('smartbike_token');
    if (!readUser(saved)) { localStorage.removeItem('smartbike_token'); return ''; }
    return saved;
  });
  const [user, setUser] = useState(() => readUser(localStorage.getItem('smartbike_token')));

  const logout = useCallback(() => {
    localStorage.removeItem('smartbike_token');
    localStorage.removeItem('smartbike_user');
    setToken(''); setUser(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('smartbike_token', data.token);
    localStorage.setItem('smartbike_user', JSON.stringify(data.user));
    setToken(data.token); setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async payload => {
    await api.post('/auth/register', payload);
    return login(payload.email, payload.password);
  }, [login]);

  useEffect(() => {
    const expire = () => logout();
    window.addEventListener('smartbike:auth-expired', expire);
    if (token) api.get('/users/me').then(({ data }) => {
      setUser(current => ({ ...current, ...data.user }));
      localStorage.setItem('smartbike_user', JSON.stringify(data.user));
    }).catch(() => {});
    return () => window.removeEventListener('smartbike:auth-expired', expire);
  }, [token, logout]);

  const value = useMemo(() => ({ token, user, setUser, login, register, logout, isAdmin: ['admin', 'company'].includes(user?.role) }), [token, user, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
