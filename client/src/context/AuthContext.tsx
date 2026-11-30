import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import api from '../services/api';
import type { ApiResponse, User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? (JSON.parse(savedUser) as User) : null;
  });
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('token')
  );
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const syncCurrentUser = async () => {
      if (token && !user) {
        try {
          const res = await api.get<never, ApiResponse<User>>('/users/me');
          if (res.data) {
            setUser(res.data);
            localStorage.setItem('user', JSON.stringify(res.data));
          }
        } catch {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
        }
      }
    };
    syncCurrentUser();
  }, [token, user]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await api.post<
        never,
        ApiResponse<{ user?: User; token?: string }> & {
          token?: string;
          user?: User;
        }
      >('/auth/login', { email, password });

      const accessToken = res.data?.token || res.token;
      if (!accessToken) {
        throw new Error('Không nhận được token xác thực từ máy chủ');
      }

      localStorage.setItem('token', accessToken);
      setToken(accessToken);

      let currentUser = res.data?.user || res.user || null;
      if (!currentUser) {
        const meRes = await api.get<never, ApiResponse<User>>('/users/me');
        currentUser = meRes.data;
      }

      if (currentUser) {
        setUser(currentUser);
        localStorage.setItem('user', JSON.stringify(currentUser));
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth phải được sử dụng bên trong AuthProvider');
  }
  return context;
}