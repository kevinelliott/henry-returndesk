import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://gcmexkcrvstmervllpka.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdjbWV4a2NydnN0bWVydmxscGthIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzYxNTc4MSwiZXhwIjoyMDg5MTkxNzgxfQ.PODY3GiRDgNT-lMKWrH0ng6c1CJOAD5XDoy_H-0sl1A';

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
