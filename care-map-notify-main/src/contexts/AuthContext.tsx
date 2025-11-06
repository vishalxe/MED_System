import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api, type User } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  useEffect(() => {
    console.log('AuthContext: Starting auto-login process');
    
    // Auto-login as admin with timeout
    const autoLogin = async () => {
      // Create mock admin user immediately for offline mode
      const mockAdminUser: User = {
        id: '1',
        name: 'Dr. Sarah Johnson',
        email: 'admin@caremap.com',
        role: 'admin',
        preferences: {
          emailNotifications: true,
          telegramNotifications: false,
          pushNotifications: true,
          lowStockThreshold: 50,
          criticalStockThreshold: 20,
          expiryAlertDays: 30,
          predictiveForecasting: true
        }
      };

      try {
        console.log('AuthContext: Attempting to connect to backend...');
        
        // Create a timeout promise (faster for better UX)
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Login timeout')), 1000);
        });

        // Try to login with default admin credentials with timeout
        const loginPromise = api.login('admin@caremap.com', 'admin123');
        const response = await Promise.race([loginPromise, timeoutPromise]) as any;
        setUser(response.user);
        console.log('AuthContext: Connected to backend successfully');
      } catch (error) {
        console.log('AuthContext: Using offline mode - backend not available');
        // Use mock admin user for offline mode
        setUser(mockAdminUser);
      } finally {
        console.log('AuthContext: Setting loading to false');
        setIsLoading(false);
      }
    };

    autoLogin();
  }, []);

  const logout = async () => {
    try {
      if (api.isAuthenticated()) {
        await api.logout();
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
