import { supabase } from '@/lib/supabase';
import { Session, User } from '@supabase/supabase-js';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';

interface AppUser {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar_url?: string;
}

interface AuthContextType {
  user: User | null;
  appUser: AppUser | null;
  session: Session | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUserProfile: (updates: { nombre?: string; avatar_url?: string }) => Promise<boolean>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data: profile, error } = await supabase
        .from('perfiles')
        .select('*')
        .eq('identificacion', userId)
        .single();

      if (error) {
        console.error('Error cargando perfil:', error);
        return null;
      }

      if (profile) {
        const userWithRole: AppUser = {
          id: userId,
          email: profile.correo_electronico || '',
          name: profile.nombre || 'Usuario',
          role: profile.role || 'user',
          avatar_url: profile.avatar_url || undefined
        };

        await supabase.auth.updateUser({
          data: { role: profile.role }
        });

        return userWithRole;
      }
      return null;
    } catch (error) {
      console.error('Error en loadUserProfile:', error);
      return null;
    }
  };

  const createUserProfile = async (user: User) => {
    try {
      console.log(' Verificando/Creando perfil para:', user.email);
      
      const { data: existingProfile, error: checkError } = await supabase
        .from('perfiles')
        .select('identificacion, role')
        .eq('identificacion', user.id)
        .single();

      if (checkError && checkError.code !== 'PGRST116') { 
        console.error(' Error verificando perfil:', checkError);
        return;
      }

      if (!existingProfile) {
        console.log(' Creando NUEVO perfil para:', user.email);
        const { error } = await supabase
          .from('perfiles')
          .insert({
            identificacion: user.id,
            correo_electronico: user.email,
            nombre: user.user_metadata?.name || 'Usuario',
            role: 'user',
            creado_en: new Date().toISOString(),
            actualizado_en: new Date().toISOString()
          });

        if (error) {
          console.error(' Error creando perfil:', error);
          const { error: upsertError } = await supabase
            .from('perfiles')
            .upsert({
              identificacion: user.id,
              correo_electronico: user.email,
              nombre: user.user_metadata?.name || 'Usuario',
              role: 'user',
              actualizado_en: new Date().toISOString()
            });

          if (upsertError) {
            console.error(' Error en upsert de perfil:', upsertError);
          } else {
            console.log(' Perfil creado con upsert');
          }
        } else {
          console.log(' Perfil creado exitosamente');
        }
      } else {
        console.log(' Perfil ya existe, rol actual:', existingProfile.role);
      }
    } catch (error) {
      console.error(' Error en createUserProfile:', error);
    }
  };


  const updateUserProfile = async (updates: { nombre?: string; avatar_url?: string }) => {
    try {
      if (!user) {
        throw new Error('No hay usuario loggeado');
      }

      const { error } = await supabase
        .from('perfiles')
        .update({
          ...updates,
          actualizado_en: new Date().toISOString()
        })
        .eq('identificacion', user.id);


      console.log('🔍 DEBUG: Resultado de update en BD:', { error, updates });
      if (error) {
        console.error(' ERROR en updateUserProfile:', error);
      } else {
        console.log(' UPDATE exitoso en BD');
      }

      if (error) {
        console.error(' Error actualizando perfil:', error);
        throw error;
      }


      const updatedProfile = await loadUserProfile(user.id);
      setAppUser(updatedProfile);
      
      console.log(' Perfil actualizado correctamente');
      return true;
    } catch (error) {
      console.error(' Error en updateUserProfile:', error);
      throw error;
    }
  };

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          const userProfile = await loadUserProfile(session.user.id);
          setAppUser(userProfile);
          console.log(' Sesión cargada, rol:', userProfile?.role);
        }
      } catch (error) {
        console.error('Error getting session:', error);
      } finally {
        setLoading(false);
      }
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth event:', event);
        setSession(session);
        setUser(session?.user ?? null);
        
        if (event === 'SIGNED_IN' && session?.user) {
          await createUserProfile(session.user);
          const userProfile = await loadUserProfile(session.user.id);
          setAppUser(userProfile);
          console.log(' Usuario loggeado, rol:', userProfile?.role);
        }
        
        if (event === 'SIGNED_OUT') {
          setAppUser(null);
        }
        
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        Alert.alert('Error de inicio de sesión', error.message);
        throw error;
      }

      console.log(' Login exitoso');
    } catch (error) {
      console.error('Error en signIn:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    try {
      setLoading(true);
      const { error, data } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            name: name,
          }
        }
      });

      if (error) {
        Alert.alert('Error de registro', error.message);
        throw error;
      }

      if (data.user) {
        console.log(' Creando perfil para nuevo usuario:', email);
        await createUserProfile(data.user);
        Alert.alert('¡Registro exitoso!', 'Tu cuenta ha sido creada correctamente.');
      }
    } catch (error) {
      console.error('Error en signUp:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      

      setUser(null);
      setAppUser(null);
      setSession(null);
      

      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error(' Error en signOut de Supabase:', error);
        return;
      }
      
      console.log(' Sesión cerrada correctamente');
      
    } catch (error) {
      console.error(' Error en signOut:', error);

      setUser(null);
      setAppUser(null);
      setSession(null);
    } finally {
      setLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    appUser,
    session,
    signIn,
    signUp,
    signOut,
    updateUserProfile,
    loading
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
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}