import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Alert } from 'react-native';
import { login as apiLogin } from '../services/api';

interface AuthContextType {
  isAdmin: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const result = await apiLogin(username, password);
      if (result.success) {
        setIsAdmin(true);
        return true;
      }
      Alert.alert('Erreur', 'Identifiants incorrects');
      return false;
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de se connecter');
      return false;
    }
  };

  const logout = () => {
    setIsAdmin(false);
    Alert.alert('Déconnexion', 'Vous avez été déconnecté');
  };

  return (
    <AuthContext.Provider value={{ isAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};