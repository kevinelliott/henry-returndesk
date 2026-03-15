import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://gcmexkcrvstmervllpka.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdjbWV4a2NydnN0bWVydmxscGthIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM2MTU3ODEsImV4cCI6MjA4OTE5MTc4MX0.jQMbzJCHznOOF7z7GhOfj7hGdkoSqRI0eoaoLU2m7vo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
