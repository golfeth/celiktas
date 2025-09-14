import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

// Supabase client oluşturma
let supabase;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables:');
  console.error('REACT_APP_SUPABASE_URL:', supabaseUrl);
  console.error('REACT_APP_SUPABASE_ANON_KEY:', supabaseAnonKey ? 'Present' : 'Missing');
  console.error('Please create a .env file in the frontend directory with:');
  console.error('REACT_APP_SUPABASE_URL=your_supabase_url');
  console.error('REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key');
  
  // Geçici olarak demo değerler kullan (gerçek Supabase projesi olmadığı için)
  const demoUrl = 'https://demo.supabase.co';
  const demoKey = 'demo-key';
  
  console.warn('Using demo values for development. Please configure real Supabase credentials.');
  console.warn('Note: Demo values will not work for actual authentication.');
  
  // Demo değerlerle devam et
  supabase = createClient(demoUrl, demoKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  });
} else {
  // Normal Supabase client oluştur
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  });
}

// Test Supabase connection
supabase.from('categories').select('count').limit(1).then(
  ({ data, error }) => {
    if (error) {
      console.error('Supabase connection test failed:', error);
    } else {
      console.log('Supabase connection test successful');
    }
  }
).catch(err => {
  console.error('Supabase connection error:', err);
});

// Export the configured Supabase client
export { supabase };
export default supabase;
