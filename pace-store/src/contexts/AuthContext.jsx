import { createContext, useContext, useState, useEffect } from 'react';
import { getAuthInstance } from '../firebase/config';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';

const AuthContext = createContext();

// Admin credentials stored locally (for offline/unconfigured state)
const LOCAL_ADMIN = { email: 'admin@pace.store', password: 'Admin@1234' };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local admin session
    const localSession = localStorage.getItem('pace_admin_session');
    if (localSession) {
      setUser({ email: LOCAL_ADMIN.email, displayName: 'Admin', isLocal: true });
      setIsAdmin(true);
    }

    const authInstance = getAuthInstance();
    if (!authInstance) { setLoading(false); return; }

    const unsub = onAuthStateChanged(authInstance, async (u) => {
      if (u) {
        const token = await u.getIdTokenResult();
        setIsAdmin(!!token.claims.admin);
        setUser(u);
      } else if (!localSession) {
        setUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = async (email, password) => {
    // Local admin login (works without Firebase)
    if (email === LOCAL_ADMIN.email && password === LOCAL_ADMIN.password) {
      const adminUser = { email, displayName: 'Admin', isLocal: true };
      setUser(adminUser);
      setIsAdmin(true);
      localStorage.setItem('pace_admin_session', 'true');
      return { user: adminUser };
    }
    const authInstance = getAuthInstance();
    if (!authInstance) throw new Error('Firebase not configured');
    const result = await signInWithEmailAndPassword(authInstance, email, password);
    return result;
  };

  const register = async (email, password, name) => {
    const authInstance = getAuthInstance();
    if (!authInstance) throw new Error('Firebase not configured');
    const result = await createUserWithEmailAndPassword(authInstance, email, password);
    await updateProfile(result.user, { displayName: name });
    return result;
  };

  const logout = async () => {
    localStorage.removeItem('pace_admin_session');
    const authInstance = getAuthInstance();
    if (authInstance) await signOut(authInstance);
    setUser(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAdmin, loading, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
