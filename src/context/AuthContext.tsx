// src/context/AuthContext.tsx
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface BasePortalUser {
  id?: string | number;
  firstName: string;
  lastName: string;
  email: string;
  joinedDate: string;
  status: string;
  type: string;
  token?: string;
  [key: string]: unknown; // Allows any extra fields returned by your backend
}

export interface StudentPortalUser extends BasePortalUser {
  type: 'student';
  studentId: string;
  grade: string;
  dateOfBirth: string;
  gender: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  joinedDate: string;
}

export interface TeacherPortalUser extends BasePortalUser {
  type: 'teacher';
  teacherId: string;
  phone: string;
}

export interface ManagementPortalUser extends BasePortalUser {  
  role: string;
  type: 'admin'; // Adjust depending on what role string you store
  managementId: string;
}


export interface AuthContextType {
  users: PortalUser | null;
  setUser: React.Dispatch<React.SetStateAction<PortalUser | null>>;
  rehydrateUser: () => void;
  authInitialized: boolean;
  setAuthInitialized: React.Dispatch<React.SetStateAction<boolean>>;
}

const getSaved = <T,>(key: string): T | null => {
  if (typeof window === 'undefined') return null;
  try {
    const jsonValue = localStorage.getItem(key);
    return jsonValue !== null ? (JSON.parse(jsonValue) as T) : null;
  } catch (e) {
    console.error('Error reading from localStorage:', e);
    return null;
  }
};

export type PortalUser =
  | StudentPortalUser
  | TeacherPortalUser
  | ManagementPortalUser;


export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [users, setUser] = useState<PortalUser | null>(null);
  const [authInitialized, setAuthInitialized] = useState<boolean>(false);
  const HAS_LAUNCHED_KEY = 'portal_user';

  const rehydrateUser = () => {
    setAuthInitialized(false);
    const storedState = getSaved<PortalUser>(HAS_LAUNCHED_KEY);
    if (storedState) {
      setUser(storedState);
    }
    setAuthInitialized(true);
  };

  useEffect(() => {
    rehydrateUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        users,
        setUser,
        rehydrateUser,
        authInitialized,
        setAuthInitialized,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Optional custom hook for cleaner imports and strict type safety
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthProvider;
