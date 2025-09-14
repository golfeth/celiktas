import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../config/supabase';
import { userRolesAPI } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [session, setSession] = useState(null);

  console.log('AuthProvider rendering - loading:', loading, 'user:', user?.email, 'error:', error);

  // Load user role from Supabase Auth metadata
  const loadUserRole = async (user) => {
    if (!user) {
      setUserRole(null);
      return;
    }
    
    try {
      // Rol bilgisini user metadata'dan al
      let role = user.user_metadata?.role;
      
      // Eğer rol yoksa, default rol ata ve güncelle
      if (!role) {
        console.log('No role found in user metadata, setting default role to admin');
        role = 'admin'; // İlk kullanıcı için admin rolü
        
        // Rol bilgisini user metadata'ya kaydet
        const { error: updateError } = await supabase.auth.updateUser({
          data: { role: role }
        });
        
        if (updateError) {
          console.error('Error updating user role:', updateError);
        } else {
          console.log('User role updated to admin');
        }
      }
      
      setUserRole(role);
    } catch (error) {
      console.error('Error loading user role:', error);
      setUserRole('admin'); // Default role
    }
  };

  // Check if user is logged in on app start
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Get initial session
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Auth session error:', error);
          setError('Authentication error: ' + error.message);
        } else {
          setSession(session);
          setUser(session?.user ?? null);
          if (session?.user) {
            await loadUserRole(session.user);
          }
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        setError('Failed to initialize authentication');
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event, session?.user?.email);
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        await loadUserRole(session.user);
      } else {
        setUserRole(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (credentials) => {
    try {
      setError(null);
      setLoading(true);
      
      const { error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password
      });

      if (error) {
        setError(error.message);
        return { success: false, error: error.message };
      }

      // User and session will be set automatically by the auth state change listener
      return { success: true };
    } catch (err) {
      const errorMessage = err.message || 'Login failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Logout error:', error);
      }
    } catch (err) {
      console.error('Logout error:', err);
    }
    // User and session will be cleared automatically by the auth state change listener
    setError(null);
  };

  const signUp = async (credentials) => {
    try {
      setError(null);
      setLoading(true);
      
      const { error } = await supabase.auth.signUp({
        email: credentials.email,
        password: credentials.password,
        options: {
          data: credentials.metadata || {}
        }
      });

      if (error) {
        setError(error.message);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (err) {
      const errorMessage = err.message || 'Sign up failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const isAuthenticated = !!user;

  // Permission check functions
  const hasPermission = (permission) => {
    if (!userRole) return false;
    
    const permissions = {
      admin: ['dashboard', 'customers', 'products', 'categories', 'settings', 'users', 'reports'],
      warehouse: ['dashboard', 'products', 'categories'], // Dashboard + depo işlemleri
      reception: ['dashboard', 'customers'] // Dashboard + müşteri işlemleri
    };
    
    return permissions[userRole]?.includes(permission) || false;
  };

  const isAdmin = () => userRole === 'admin';
  const isWarehouse = () => userRole === 'warehouse';
  const isReception = () => userRole === 'reception';

  const value = {
    user,
    userRole,
    session,
    loading,
    error,
    login,
    logout,
    signUp,
    isAuthenticated,
    hasPermission,
    isAdmin,
    isWarehouse,
    isReception,
    setError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
