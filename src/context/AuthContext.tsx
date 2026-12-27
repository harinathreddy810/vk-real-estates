import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, verifyAdminUser } from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  logout: () => Promise<void>;
  refreshClaims: () => Promise<boolean>;
}

const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const CLAIM_RECHECK_MS = 5 * 60 * 1000; // 5 minutes

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isAdmin: false,
  loading: true,
  logout: async () => {},
  refreshClaims: async () => false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
    setIsAdmin(false);
  }, []);

  const checkClaims = useCallback(
    async (currentUser: User | null): Promise<boolean> => {
      if (!currentUser) {
        setIsAdmin(false);
        return false;
      }
      try {
        const valid = await verifyAdminUser(currentUser);
        if (!valid) {
          await logout();
          return false;
        }
        setIsAdmin(true);
        return true;
      } catch {
        setIsAdmin(false);
        return false;
      }
    },
    [logout]
  );

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      await checkClaims(firebaseUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [checkClaims]);

  // Periodically re-verify admin claims & enforce 30-min idle auto-logout
  useEffect(() => {
    if (!user || !isAdmin) return;

    let idleTimer: ReturnType<typeof setTimeout>;
    const resetIdleTimer = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        logout();
      }, IDLE_TIMEOUT_MS);
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer, { passive: true }));
    resetIdleTimer();

    const claimInterval = setInterval(() => {
      checkClaims(auth?.currentUser || null);
    }, CLAIM_RECHECK_MS);

    return () => {
      clearTimeout(idleTimer);
      clearInterval(claimInterval);
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
    };
  }, [user, isAdmin, logout, checkClaims]);

  const refreshClaims = async () => {
    return await checkClaims(auth?.currentUser || null);
  };

  return (
    <AuthContext.Provider value={{ user, isAdmin, loading, logout, refreshClaims }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
