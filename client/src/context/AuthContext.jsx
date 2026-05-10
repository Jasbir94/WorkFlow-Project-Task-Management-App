import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { setLogoutHandler } from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('workflow_user');
    localStorage.removeItem('workflow_token');

    try {
      await api.post('/auth/logout');
    } catch (err) {}

    window.location.href = '/login';
  }, []);

  useEffect(() => {
    setLogoutHandler(logout);
  }, [logout]);




  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedUser = localStorage.getItem('workflow_user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }

        // Try to refresh token on initial load
        const res = await api.post('/auth/refresh');
        if (res.data.success) {
          const newToken = res.data.accessToken;
          setToken(newToken);
          localStorage.setItem('workflow_token', newToken);
          
          const userRes = await api.get('/users/me');
          if (userRes.data.success) {
            setUser(userRes.data.data);
            localStorage.setItem('workflow_user', JSON.stringify(userRes.data.data));
          }
        }
      } catch (err) {
        console.log('No valid session', err);
        setUser(null);
        setToken(null);
        localStorage.removeItem('workflow_user');
        localStorage.removeItem('workflow_token');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = (userData, accessToken) => {
    setUser(userData);
    setToken(accessToken);
    localStorage.setItem('workflow_user', JSON.stringify(userData));
    localStorage.setItem('workflow_token', accessToken);
  };

  const updateProfile = (userData) => {
    setUser(userData);
    localStorage.setItem('workflow_user', JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateProfile }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
