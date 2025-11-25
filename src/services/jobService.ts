import { supabase } from './supabase';

export interface Job {
  id: string;
  user_id: string; // Company user ID
  company_name: string;
  title: string;
  type: string;
  category: string;
  location: string;
  salary: string;
  hours: string;
  description: string;
  responsibilities?: string;
  requirements: string[];
  skills_required?: string[];
  posted_date: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SavedJob {
  id: string;
  user_id: string;
  job_id: string;
  created_at?: string;
}

// Create job posting
export const createJob = async (job: Omit<Job, 'id' | 'posted_date' | 'is_active' | 'created_at' | 'updated_at'>) => {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .insert([{
        ...job,
        posted_date: new Date().toISOString(),
        is_active: true,
      }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error creating job:', error);
    return { data: null, error: error.message };
  }
};

// Get all active jobs
export const getAllJobs = async () => {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error fetching jobs:', error);
    return { data: null, error: error.message };
  }
};

// Get jobs by company user ID
export const getJobsByCompany = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error fetching company jobs:', error);
    return { data: null, error: error.message };
  }
};

// Get job by id
export const getJobById = async (jobId: string) => {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error fetching job:', error);
    return { data: null, error: error.message };
  }
};

// Update job
export const updateJob = async (jobId: string, updates: Partial<Job>) => {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .update(updates)
      .eq('id', jobId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error updating job:', error);
    return { data: null, error: error.message };
  }
};

// Delete job (soft delete by setting is_active to false)
export const deleteJob = async (jobId: string) => {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .update({ is_active: false })
      .eq('id', jobId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error deleting job:', error);
    return { data: null, error: error.message };
  }
};

// Save job for student
export const saveJob = async (userId: string, jobId: string) => {
  try {
    const { data, error } = await supabase
      .from('saved_jobs')
      .insert([{ user_id: userId, job_id: jobId }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error saving job:', error);
    return { data: null, error: error.message };
  }
};

// Unsave job
export const unsaveJob = async (userId: string, jobId: string) => {
  try {
    const { error } = await supabase
      .from('saved_jobs')
      .delete()
      .eq('user_id', userId)
      .eq('job_id', jobId);

    if (error) throw error;
    return { error: null };
  } catch (error: any) {
    console.error('Error unsaving job:', error);
    return { error: error.message };
  }
};

// Get saved jobs for user
export const getSavedJobs = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('saved_jobs')
      .select(`
        *,
        jobs (*)
      `)
      .eq('user_id', userId);

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error fetching saved jobs:', error);
    return { data: null, error: error.message };
  }
};

// Check if job is saved
export const isJobSaved = async (userId: string, jobId: string) => {
  try {
    const { data, error } = await supabase
      .from('saved_jobs')
      .select('id')
      .eq('user_id', userId)
      .eq('job_id', jobId)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "not found"
    return { isSaved: !!data, error: null };
  } catch (error: any) {
    console.error('Error checking if job is saved:', error);
    return { isSaved: false, error: error.message };
  }
};

// Search jobs
export const searchJobs = async (query: string, filters?: {
  type?: string;
  category?: string;
  location?: string;
}) => {
  try {
    let queryBuilder = supabase
      .from('jobs')
      .select('*')
      .eq('is_active', true);

    // Text search
    if (query) {
      queryBuilder = queryBuilder.or(`title.ilike.%${query}%,company_name.ilike.%${query}%,description.ilike.%${query}%`);
    }

    // Filters
    if (filters?.type) {
      queryBuilder = queryBuilder.eq('type', filters.type);
    }
    if (filters?.category) {
      queryBuilder = queryBuilder.eq('category', filters.category);
    }
    if (filters?.location) {
      queryBuilder = queryBuilder.eq('location', filters.location);
    }

    const { data, error } = await queryBuilder.order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error searching jobs:', error);
    return { data: null, error: error.message };
  }
};

// =============================================
// JOB APPLICATIONS
// =============================================

export interface JobApplication {
  id: string;
  job_id: string;
  student_id: string;
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
  applied_at: string;
}

// Apply to a job
export const applyToJob = async (jobId: string, studentId: string) => {
  try {
    const { data, error } = await supabase
      .from('job_applications')
      .insert([
        {
          job_id: jobId,
          student_id: studentId,
          status: 'pending'
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error applying to job:', error);
    return { data: null, error: error.message };
  }
};

// Check if student has applied to a job
export const hasAppliedToJob = async (jobId: string, studentId: string) => {
  try {
    const { data, error } = await supabase
      .from('job_applications')
      .select('id')
      .eq('job_id', jobId)
      .eq('student_id', studentId)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned
    return { hasApplied: !!data, error: null };
  } catch (error: any) {
    console.error('Error checking application:', error);
    return { hasApplied: false, error: error.message };
  }
};

// Get applications for a specific job (for companies)
export const getJobApplications = async (jobId: string) => {
  try {
    // First, get all applications for this job
    const { data: applications, error: appError } = await supabase
      .from('job_applications')
      .select('*')
      .eq('job_id', jobId)
      .order('applied_at', { ascending: false });

    if (appError) throw appError;
    
    if (!applications || applications.length === 0) {
      return { data: [], error: null };
    }

    // Get student IDs
    const studentIds = applications.map(app => app.student_id);

    // Fetch student profiles
    const { data: students, error: studentsError } = await supabase
      .from('profiles')
      .select('id, email, name, university, major, gpa, soft_skills, hard_skills, language_levels, portfolio_url, linkedin_url, github_url, salary_expectation, weekly_hours, avatar_url, bio')
      .in('id', studentIds);

    if (studentsError) throw studentsError;

    // Combine applications with student data
    const applicationsWithStudents = applications.map(app => {
      const student = students?.find(s => s.id === app.student_id);
      return {
        ...app,
        student: student || null
      };
    });

    return { data: applicationsWithStudents, error: null };
  } catch (error: any) {
    console.error('Error fetching job applications:', error);
    return { data: null, error: error.message };
  }
};

// Get all applications for a student
export const getStudentApplications = async (studentId: string) => {
  try {
    // First, get all applications for this student
    const { data: applications, error: appError } = await supabase
      .from('job_applications')
      .select('*')
      .eq('student_id', studentId)
      .order('applied_at', { ascending: false });

    if (appError) throw appError;
    
    if (!applications || applications.length === 0) {
      return { data: [], error: null };
    }

    // Get job IDs
    const jobIds = applications.map(app => app.job_id);

    // Fetch jobs
    const { data: jobs, error: jobsError } = await supabase
      .from('jobs')
      .select('id, title, company_name, location, salary, description, requirements, responsibilities, category, type, hours, skills_required, posted_date')
      .in('id', jobIds);

    if (jobsError) throw jobsError;

    // Combine applications with job data
    const applicationsWithJobs = applications.map(app => {
      const job = jobs?.find(j => j.id === app.job_id);
      return {
        ...app,
        job: job || null
      };
    });

    return { data: applicationsWithJobs, error: null };
  } catch (error: any) {
    console.error('Error fetching student applications:', error);
    return { data: null, error: error.message };
  }
};

// Update application status (for companies)
export const updateApplicationStatus = async (applicationId: string, status: 'pending' | 'reviewed' | 'accepted' | 'rejected') => {
  try {
    const { data, error } = await supabase
      .from('job_applications')
      .update({ status })
      .eq('id', applicationId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error updating application status:', error);
    return { data: null, error: error.message };
  }
};
