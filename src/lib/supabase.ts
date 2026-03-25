import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ehmmolimyozrpvevlewe.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVobW1vbGlteW96cnB2ZXZsZXdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0NTYwOTYsImV4cCI6MjA5MDAzMjA5Nn0.BAUd0DeYPPALnHPNkUFpKUCLzGgUh1Jmd-Qr57UVxdU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
