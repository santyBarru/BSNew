import { supabase } from './supabase';

export interface Student {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  university: string;
  major: string;
  semester: number;
  graduation_year: number;
  gpa?: string;
  bio?: string;
  skills: string[];
  languages: string[];
  availability: string;
  created_at?: string;
  updated_at?: string;
}

// Create student profile
export const createStudentProfile = async (student: Omit<Student, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    const { data, error } = await supabase
      .from('students')
      .insert([student])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error creating student profile:', error);
    return { data: null, error: error.message };
  }
};

// Get all students
export const getAllStudents = async () => {
  try {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error fetching students:', error);
    return { data: null, error: error.message };
  }
};

// Get student by user_id
export const getStudentByUserId = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error fetching student:', error);
    return { data: null, error: error.message };
  }
};

// Update student profile
export const updateStudentProfile = async (userId: string, updates: Partial<Student>) => {
  try {
    const { data, error } = await supabase
      .from('students')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error updating student profile:', error);
    return { data: null, error: error.message };
  }
};

// Search students
export const searchStudents = async (query: string) => {
  try {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .or(`name.ilike.%${query}%,major.ilike.%${query}%,university.ilike.%${query}%`)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error searching students:', error);
    return { data: null, error: error.message };
  }
};
