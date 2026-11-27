import { createContext, useContext, useState, useCallback } from 'react';
import { authApi } from '../services/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read('tr_user'));

  const saveSession = useCallback(({ token, user: u }) => {
    localStorage.setItem('tr_token', token);
    localStorage.setItem('tr_user', JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  const login = async (creds) => saveSession(await authApi.login(creds));
  const register = async (data) => saveSession(await authApi.register(data));
  const studentLogin = async (creds) => saveSession(await authApi.studentLogin(creds));

  // Parent -> Student: remember the parent's session so "Exit" needs no password.
  const switchToStudent = async (pin) => {
    const parentSession = { token: localStorage.getItem('tr_token'), user };
    const session = await authApi.studentSwitch(pin);
    localStorage.setItem('tr_parent_session', JSON.stringify(parentSession));
    return saveSession(session);
  };

  const exitStudentMode = () => {
    const parentSession = read('tr_parent_session');
    localStorage.removeItem('tr_parent_session');
    if (parentSession) return saveSession(parentSession);
    logout();
    return null;
  };

  const logout = () => {
    ['tr_token', 'tr_user', 'tr_parent_session'].forEach((k) => localStorage.removeItem(k));
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, studentLogin, switchToStudent, exitStudentMode, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
