import { supabase } from './supabase';

export interface Profile {
  id: string;
  email: string;
  name: string;
  username?: string;
  avatar_url?: string;
  bio?: string;
  website?: string;
  location?: string;
  birth_date?: string;
  phone?: string;
  gender?: string;
  points?: number;
  is_verified?: boolean;
  last_active?: string;
  user_type: 'student' | 'company';
  
  // Student-specific fields
  university?: string;
  major?: string;
  semester?: number;
  graduation_year?: number;
  gpa?: string;
  skills?: string[];
  languages?: string[];
  availability?: string;
  soft_skills?: string[];
  hard_skills?: string[];
  experience?: any[];
  projects?: any[];
  certifications?: any[];
  language_levels?: any;
  portfolio_url?: string;
  linkedin_url?: string;
  github_url?: string;
  salary_expectation?: string;
  weekly_hours?: string;
  
  // Company-specific fields
  industry?: string;
  company_size?: string;
  company_description?: string;
  
  created_at?: string;
  updated_at?: string;
}

// Create profile (for both students and companies)
export const createProfile = async (profile: Omit<Profile, 'created_at' | 'updated_at' | 'points' | 'is_verified'>) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .insert([profile])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error creating profile:', error);
    return { data: null, error: error.message };
  }
};

// Get profile by user ID
export const getProfileByUserId = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error getting profile:', error);
    return { data: null, error: error.message };
  }
};

// Update profile
export const updateProfile = async (userId: string, updates: Partial<Profile>) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error updating profile:', error);
    return { data: null, error: error.message };
  }
};

// Get all students
export const getAllStudents = async () => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_type', 'student')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error getting students:', error);
    return { data: null, error: error.message };
  }
};

// Get all companies
export const getAllCompanies = async () => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_type', 'company')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error getting companies:', error);
    return { data: null, error: error.message };
  }
};

// Search students by name, university, or major
export const searchStudents = async (query: string) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_type', 'student')
      .or(`name.ilike.%${query}%,university.ilike.%${query}%,major.ilike.%${query}%`)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error searching students:', error);
    return { data: null, error: error.message };
  }
};

// Search companies by name or industry
export const searchCompanies = async (query: string) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_type', 'company')
      .or(`name.ilike.%${query}%,industry.ilike.%${query}%`)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error searching companies:', error);
    return { data: null, error: error.message };
  }
};

// Update last active timestamp
export const updateLastActive = async (userId: string) => {
  try {
    const { error } = await supabase
      .from('profiles')
      .update({ last_active: new Date().toISOString() })
      .eq('id', userId);

    if (error) throw error;
    return { error: null };
  } catch (error: any) {
    console.error('Error updating last active:', error);
    return { error: error.message };
  }
};
