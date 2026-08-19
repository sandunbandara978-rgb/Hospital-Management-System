import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

export type UserRole =
  | 'SUPER_ADMIN'
  | 'HOSPITAL_ADMIN'
  | 'DOCTOR'
  | 'NURSE'
  | 'RECEPTIONIST'
  | 'PHARMACIST'
  | 'LAB_TECHNICIAN'
  | 'ACCOUNTANT'
  | 'PATIENT';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginRole: (role: UserRole, email: string, fullName: string) => void;
  logout: () => void;
  hasRole: (...roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const roleNamesMap: Record<string, { name: string; role: UserRole }> = {
  'admin@hms.com': { name: 'Dr. Arthur Pendelton', role: 'SUPER_ADMIN' },
  'hospadmin@hms.com': { name: 'Sarah Jenkins', role: 'HOSPITAL_ADMIN' },
  'doctor.cardio@hms.com': { name: 'Dr. Sanjeewa Wickramasinghe', role: 'DOCTOR' },
  'doctor.neuro@hms.com': { name: 'Dr. Ananya Fernando', role: 'DOCTOR' },
  'nurse.joy@hms.com': { name: 'Nurse Joy Adams', role: 'NURSE' },
  'reception.sam@hms.com': { name: 'Sam Perera', role: 'RECEPTIONIST' },
  'pharmacy.linda@hms.com': { name: 'Linda Silva', role: 'PHARMACIST' },
  'lab.tech@hms.com': { name: 'Kevin De Silva', role: 'LAB_TECHNICIAN' },
  'accountant@hms.com': { name: 'Robert Vance', role: 'ACCOUNTANT' },
  'patient.john@hms.com': { name: 'John Doe', role: 'PATIENT' },
};

const defaultAdminUser: User = {
  id: 'user-admin-default',
  email: 'admin@hms.com',
  fullName: 'Dr. Arthur Pendelton',
  phone: '+94 77 111 2233',
  role: 'SUPER_ADMIN',
};

const safeJsonParse = (key: string): any => {
  try {
    const item = localStorage.getItem(key);
    if (!item || item === 'undefined' || item === 'null') return null;
    return JSON.parse(item);
  } catch (e) {
    localStorage.removeItem(key);
    return null;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = safeJsonParse('hms_user');
    if (saved) return saved;
    localStorage.setItem('hms_user', JSON.stringify(defaultAdminUser));
    localStorage.setItem('hms_access_token', 'demo_mock_token_2026');
    return defaultAdminUser;
  });

  const [token, setToken] = useState<string | null>(() => {
    const saved = localStorage.getItem('hms_access_token');
    if (saved) return saved;
    return 'demo_mock_token_2026';
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const loginRole = (role: UserRole, email: string, fullName: string) => {
    const userObj: User = {
      id: `user-${Date.now()}`,
      email,
      fullName,
      phone: '+94 77 111 2233',
      role,
    };
    const mockToken = 'demo_mock_token_2026';
    localStorage.setItem('hms_access_token', mockToken);
    localStorage.setItem('hms_user', JSON.stringify(userObj));
    setUser(userObj);
    setToken(mockToken);
  };

  const login = async (email: string, password: string) => {
    const cleanEmail = (email || 'admin@hms.com').toLowerCase().trim();
    const preset = roleNamesMap[cleanEmail] || { name: 'Hospital Staff User', role: 'SUPER_ADMIN' };
    loginRole(preset.role, cleanEmail, preset.name);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('hms_access_token');
    localStorage.removeItem('hms_refresh_token');
    localStorage.removeItem('hms_user');
  };

  const activeUser = user || safeJsonParse('hms_user');
  const activeToken = token || localStorage.getItem('hms_access_token');
  const isAuthenticated = !!activeUser && !!activeToken;

  const hasRole = (...roles: UserRole[]) => {
    const current = activeUser;
    if (!current) return false;
    if (roles.length === 0) return true;
    return roles.includes(current.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user: activeUser,
        token: activeToken,
        isAuthenticated,
        isLoading,
        login,
        loginRole,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
