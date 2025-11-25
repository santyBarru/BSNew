import { supabase } from './supabase';

export interface Company {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  industry: string;
  size: string;
  location: string;
  website?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

// Create company profile
export const createCompanyProfile = async (company: Omit<Company, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    const { data, error } = await supabase
      .from('companies')
      .insert([company])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error creating company profile:', error);
    return { data: null, error: error.message };
  }
};

// Get company by user_id
export const getCompanyByUserId = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error fetching company:', error);
    return { data: null, error: error.message };
  }
};

// Update company profile
export const updateCompanyProfile = async (userId: string, updates: Partial<Company>) => {
  try {
    const { data, error } = await supabase
      .from('companies')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error updating company profile:', error);
    return { data: null, error: error.message };
  }
};
