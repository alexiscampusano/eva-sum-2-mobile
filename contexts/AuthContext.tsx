import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import StorageService from '../services/StorageService';
import { AuthUser, User } from '../types';

/**
 * AuthContext - Contexto para manejar la autenticación
 * Separa la lógica de autenticación del UI (Separation of Concerns)
 */

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Efecto para verificar si hay una sesión activa al iniciar la app
   */
  useEffect(() => {
    checkCurrentUser();
  }, []);

  /**
   * Verifica si hay un usuario en sesión
   */
  const checkCurrentUser = async () => {
    try {
      const userIdResponse = await StorageService.getCurrentUserId();

      if (userIdResponse.success && userIdResponse.data) {
        const usersResponse = await StorageService.getUsers();

        if (usersResponse.success && usersResponse.data) {
          const currentUser = usersResponse.data.find((u) => u.id === userIdResponse.data);

          if (currentUser) {
            setUser({
              id: currentUser.id,
              username: currentUser.username,
            });
          }
        }
      }
    } catch (error) {
      console.error('Error checking current user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Inicia sesión con username y password
   */
  const login = async (
    username: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      // Validaciones básicas
      if (!username.trim() || !password.trim()) {
        return {
          success: false,
          error: 'Usuario y contraseña son requeridos',
        };
      }

      // Buscar usuario
      const userResponse = await StorageService.findUserByUsername(username);

      if (!userResponse.success) {
        return {
          success: false,
          error: userResponse.error,
        };
      }

      if (!userResponse.data) {
        return {
          success: false,
          error: 'Usuario no encontrado',
        };
      }

      // Verificar contraseña
      if (userResponse.data.password !== password) {
        return {
          success: false,
          error: 'Contraseña incorrecta',
        };
      }

      // Guardar sesión
      await StorageService.saveCurrentUser(userResponse.data.id);

      // Actualizar estado
      setUser({
        id: userResponse.data.id,
        username: userResponse.data.username,
      });

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: `Error al iniciar sesión: ${error}`,
      };
    }
  };

  /**
   * Registra un nuevo usuario
   */
  const register = async (
    username: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      // Validaciones
      if (!username.trim() || !password.trim()) {
        return {
          success: false,
          error: 'Usuario y contraseña son requeridos',
        };
      }

      if (username.length < 3) {
        return {
          success: false,
          error: 'El usuario debe tener al menos 3 caracteres',
        };
      }

      if (password.length < 6) {
        return {
          success: false,
          error: 'La contraseña debe tener al menos 6 caracteres',
        };
      }

      // Crear nuevo usuario
      const newUser: User = {
        id: `user_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        username: username.trim(),
        password, // En producción, esto debería estar hasheado
        createdAt: new Date().toISOString(),
      };

      const addUserResponse = await StorageService.addUser(newUser);

      if (!addUserResponse.success) {
        return {
          success: false,
          error: addUserResponse.error,
        };
      }

      // Guardar sesión
      await StorageService.saveCurrentUser(newUser.id);

      // Actualizar estado
      setUser({
        id: newUser.id,
        username: newUser.username,
      });

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: `Error al registrar usuario: ${error}`,
      };
    }
  };

  /**
   * Cierra la sesión del usuario
   */
  const logout = async () => {
    try {
      await StorageService.clearCurrentUser();
      setUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    register,
    logout,
    isAuthenticated: user !== null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook personalizado para usar el contexto de autenticación
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }

  return context;
};
