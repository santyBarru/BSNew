import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zspsjmjqadivptuqukpe.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzcHNqbWpxYWRpdnB0dXF1a3BlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc2MjU2NDUsImV4cCI6MjA3MzIwMTY0NX0.PsFWCvCm-pz989AIO4khecVMlnRGvyfTFq1flFiSVIQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
