import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from '../api/client';
import { UserRole } from '../theme';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  vehicleId?: string;
  operatorId?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role?: string;
    vehiclePlate?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_KEY = 'auth-user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  async function loadStoredAuth() {
    try {
      const storedToken = await apiClient.loadToken();
      const storedUser = await AsyncStorage.getItem(USER_KEY);

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));

        try {
          const res = await apiClient.getProfile();
          if (res.user) {
            const freshUser: User = {
              id: res.user.id,
              name: res.user.name,
              email: res.user.email,
              role: res.user.role as UserRole,
              phone: res.user.phone,
              avatar: res.user.avatar,
              vehicleId: res.user.vehicleId,
              operatorId: res.user.operatorId,
            };
            setUser(freshUser);
            await AsyncStorage.setItem(USER_KEY, JSON.stringify(freshUser));
          }
        } catch {
          // Token might be expired, clear everything
          await apiClient.clearToken();
          await AsyncStorage.removeItem(USER_KEY);
          setToken(null);
          setUser(null);
        }
      }
    } catch (error) {
      console.error('Failed to load auth:', error);
    } finally {
      setLoading(false);
    }
  }

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiClient.login(email, password);
    const loggedInUser: User = {
      id: res.user.id,
      name: res.user.name,
      email: res.user.email,
      role: res.user.role as UserRole,
      vehicleId: res.user.vehicleId,
      operatorId: res.user.operatorId,
    };
    setToken(res.token);
    setUser(loggedInUser);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(loggedInUser));
  }, []);

  const register = useCallback(async (data: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role?: string;
    vehiclePlate?: string;
  }) => {
    await apiClient.register(data);
  }, []);

  const logout = useCallback(async () => {
    await apiClient.clearToken();
    await AsyncStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const res = await apiClient.getProfile();
      if (res.user) {
        const freshUser: User = {
          id: res.user.id,
          name: res.user.name,
          email: res.user.email,
          role: res.user.role as UserRole,
          phone: res.user.phone,
          avatar: res.user.avatar,
          vehicleId: res.user.vehicleId,
          operatorId: res.user.operatorId,
        };
        setUser(freshUser);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(freshUser));
      }
    } catch {
      // Silent fail
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
