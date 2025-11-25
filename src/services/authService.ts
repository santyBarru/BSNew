import { supabase } from './supabase';

export interface AuthUser {
  id: string;
  email: string;
  userType: 'student' | 'company';
  metadata?: any;
}

// Sign up
export const signUp = async (
  email: string,
  password: string,
  userType: 'student' | 'company',
  metadata?: any
) => {
  try {
    console.log('Starting signUp for:', email, 'Type:', userType);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          user_type: userType,
          ...metadata,
        },
        // Disable email confirmation for development
        emailRedirectTo: undefined,
      },
    });

    if (error) {
      console.error('Supabase signUp error:', error);
      throw error;
    }
    
    console.log('SignUp successful, user:', data.user?.id);
    return { data, error: null };
  } catch (error: any) {
    console.error('SignUp catch error:', error);
    return { data: null, error: error.message || 'Error al registrar usuario' };
  }
};

// Sign in
export const signIn = async (email: string, password: string) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};

// Sign out
export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
};

// Get current user
export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return { user, error: null };
  } catch (error: any) {
    return { user: null, error: error.message };
  }
};

// Get session
export const getSession = async () => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    return { session, error: null };
  } catch (error: any) {
    return { session: null, error: error.message };
  }
};

// Listen to auth state changes
export const onAuthStateChange = (callback: (user: any) => void) => {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(session?.user ?? null);
  });
};
