import { supabase } from './supabase';

export interface Interview {
  id: string;
  company_id: string;
  student_id: string;
  job_id?: string;
  title: string;
  description?: string;
  scheduled_date: string;
  duration_minutes: number;
  location?: string;
  meeting_link?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  notes?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  company?: any;
  student?: any;
  job?: any;
}

export const interviewService = {
  // Create a new interview
  async createInterview(interviewData: {
    student_id: string;
    job_id?: string;
    title: string;
    description?: string;
    scheduled_date: string;
    duration_minutes?: number;
    location?: string;
    meeting_link?: string;
    notes?: string;
  }): Promise<{ data: Interview | null; error: any }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { data: null, error: new Error('Not authenticated') };
      }

      const { data, error } = await supabase
        .from('interviews')
        .insert({
          company_id: user.id,
          ...interviewData,
        })
        .select()
        .single();

      return { data, error };
    } catch (error) {
      console.error('Error creating interview:', error);
      return { data: null, error };
    }
  },

  // Get all interviews for a company
  async getCompanyInterviews(): Promise<{ data: Interview[] | null; error: any }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { data: null, error: new Error('Not authenticated') };
      }

      const { data, error } = await supabase
        .from('interviews')
        .select(`
          *,
          student:student_id(id, name, email, avatar_url, university, major),
          job:job_id(id, title, company_name)
        `)
        .eq('company_id', user.id)
        .order('scheduled_date', { ascending: true });

      return { data, error };
    } catch (error) {
      console.error('Error fetching company interviews:', error);
      return { data: null, error };
    }
  },

  // Get all interviews for a student
  async getStudentInterviews(): Promise<{ data: Interview[] | null; error: any }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { data: null, error: new Error('Not authenticated') };
      }

      const { data, error } = await supabase
        .from('interviews')
        .select(`
          *,
          company:company_id(id, name, email, avatar_url, industry, company_size),
          job:job_id(id, title, company_name)
        `)
        .eq('student_id', user.id)
        .order('scheduled_date', { ascending: true });

      return { data, error };
    } catch (error) {
      console.error('Error fetching student interviews:', error);
      return { data: null, error };
    }
  },

  // Update interview status
  async updateInterviewStatus(
    interviewId: string,
    status: Interview['status']
  ): Promise<{ data: Interview | null; error: any }> {
    try {
      const { data, error } = await supabase
        .from('interviews')
        .update({ status })
        .eq('id', interviewId)
        .select()
        .single();

      return { data, error };
    } catch (error) {
      console.error('Error updating interview status:', error);
      return { data: null, error };
    }
  },

  // Update interview details
  async updateInterview(
    interviewId: string,
    updates: Partial<Interview>
  ): Promise<{ data: Interview | null; error: any }> {
    try {
      const { data, error } = await supabase
        .from('interviews')
        .update(updates)
        .eq('id', interviewId)
        .select()
        .single();

      return { data, error };
    } catch (error) {
      console.error('Error updating interview:', error);
      return { data: null, error };
    }
  },

  // Delete interview
  async deleteInterview(interviewId: string): Promise<{ error: any }> {
    try {
      const { error } = await supabase
        .from('interviews')
        .delete()
        .eq('id', interviewId);

      return { error };
    } catch (error) {
      console.error('Error deleting interview:', error);
      return { error };
    }
  },

  // Get interviews for a specific date
  async getInterviewsByDate(date: Date, isCompany: boolean): Promise<{ data: Interview[] | null; error: any }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { data: null, error: new Error('Not authenticated') };
      }

      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const query = supabase
        .from('interviews')
        .select(`
          *,
          ${isCompany ? 'student:student_id(id, name, email, avatar_url, university, major)' : 'company:company_id(id, name, email, avatar_url, industry)'},
          job:job_id(id, title, company_name)
        `)
        .gte('scheduled_date', startOfDay.toISOString())
        .lte('scheduled_date', endOfDay.toISOString())
        .order('scheduled_date', { ascending: true });

      if (isCompany) {
        query.eq('company_id', user.id);
      } else {
        query.eq('student_id', user.id);
      }

      const { data, error } = await query;

      return { data, error };
    } catch (error) {
      console.error('Error fetching interviews by date:', error);
      return { data: null, error };
    }
  },
};
