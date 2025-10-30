import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Supabase client oluşturma
let supabase;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables!');
  console.error('REACT_APP_SUPABASE_URL:', supabaseUrl);
  console.error('REACT_APP_SUPABASE_ANON_KEY:', supabaseAnonKey ? 'Present' : 'Missing');
  console.error('');
  console.error('🔧 To fix this:');
  console.error('1. Create a Supabase project at https://supabase.com');
  console.error('2. Create a .env file in the frontend directory with:');
  console.error('   REACT_APP_SUPABASE_URL=your_supabase_project_url');
  console.error('   REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key');
  console.error('');
  console.error('🚫 Application will not work without proper Supabase configuration.');
  
  // Create a mock client that throws errors
  supabase = {
    auth: {
      signInWithPassword: () => Promise.reject(new Error('Supabase not configured. Please set up environment variables.')),
      signUp: () => Promise.reject(new Error('Supabase not configured. Please set up environment variables.')),
      signOut: () => Promise.reject(new Error('Supabase not configured. Please set up environment variables.')),
      getUser: () => Promise.reject(new Error('Supabase not configured. Please set up environment variables.'))
    },
    from: () => ({
      select: () => Promise.reject(new Error('Supabase not configured. Please set up environment variables.')),
      insert: () => Promise.reject(new Error('Supabase not configured. Please set up environment variables.')),
      update: () => Promise.reject(new Error('Supabase not configured. Please set up environment variables.')),
      delete: () => Promise.reject(new Error('Supabase not configured. Please set up environment variables.'))
    })
  };
} else {
  // Normal Supabase client oluştur
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
      storageKey: 'celiktas-auth-token',
      flowType: 'pkce'
    }
  });
}

// Test Supabase connection
supabase.from('categories').select('count').limit(1).then(
  ({ data, error }) => {
    if (error) {
      console.error('❌ Supabase connection test failed:', error);
      console.error('Error details:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      });
    } else {
      console.log('✅ Supabase connection test successful');
      console.log('Environment:', process.env.NODE_ENV);
      console.log('Supabase URL:', supabaseUrl ? 'SET' : 'NOT SET');
    }
  }
).catch(err => {
  console.error('❌ Supabase connection error:', err);
  console.error('Environment:', process.env.NODE_ENV);
  console.error('REACT_APP_SUPABASE_URL:', process.env.REACT_APP_SUPABASE_URL ? 'SET' : 'NOT SET');
  console.error('REACT_APP_SUPABASE_ANON_KEY:', process.env.REACT_APP_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET');
});

// Export the configured Supabase client
export { supabase };
export default supabase;
